import React, { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import {
  Camera,
  Maximize2,
  Minimize2,
  RotateCcw,
  Trash2,
} from 'lucide-react';
import {
  CameraPreset,
  DEFAULT_DIMENSIONS,
  DEFAULT_LIMITS,
  RigViewMode,
} from '../../kinematics/types.ts';
import {
  computeActuatorTipThree,
  damp,
  formatDeg,
  formatMm,
  joystickToStandMeters,
  shortestAngleDeltaDeg,
} from '../../kinematics/cylindrical.ts';
import { buildSmartStand } from './buildSmartStand.ts';
import { buildLpgAndRegulator } from './buildLpgAndRegulator.ts';
import { buildActuatorRig } from './buildActuatorRig.ts';
import { buildBaseAndOverlays } from './buildBaseAndOverlays.ts';

export interface CylinderStand3DViewportProps {
  /** Live LEAKX stand joystick coordinates (-100..+100) synced with deviceState */
  standX: number;
  standY: number;
  standPoweredOn: boolean;
  /** Real telemetry displayed on the 3D regulator OLED screen */
  gasPercent: number;
  valveOpen: boolean;
  batteryPercent: number;
  estimatedDays: number | null;
  /** Rig view mode */
  rigMode: RigViewMode;
  /** Cylindrical-coordinate actuator pose */
  r: number;
  theta: number;
  z: number;
  /** Independent piston stroke (metres) */
  pistonExt: number;
  /** Visual options */
  wireframe: boolean;
  transparent: boolean;
  sectionView: boolean;
  explodedFactor: number;
  showCoords: boolean;
  showTrajectory: boolean;
  /** Compact height override */
  heightClass?: string;
}

const CAMERA_PRESETS: Record<CameraPreset, { pos: [number, number, number]; target: [number, number, number] }> = {
  stand: { pos: [0.46, 0.68, 1.38], target: [0.0, 0.36, 0.0] },
  iso: { pos: [1.55, 1.18, 1.72], target: [-0.04, 0.36, -0.02] },
  front: { pos: [0.0, 0.58, 2.02], target: [-0.02, 0.34, 0.0] },
  side: { pos: [2.05, 0.62, 0.0], target: [-0.04, 0.36, 0.0] },
  top: { pos: [0.0, 2.4, 0.01], target: [0.0, 0.08, 0.0] },
  reset: { pos: [0.46, 0.68, 1.38], target: [0.0, 0.36, 0.0] },
};

export const CylinderStand3DViewport: React.FC<CylinderStand3DViewportProps> = (props) => {
  const wrapperRef = useRef<HTMLDivElement | null>(null);
  const canvasHostRef = useRef<HTMLDivElement | null>(null);
  const [isFullscreen, setIsFullscreen] = useState(false);

  // Latest props ref so the 60fps Three.js loop reads fresh targets without rebuilding WebGL!
  const propsRef = useRef(props);
  propsRef.current = props;

  // Imperative handles for buttons
  const cameraGoalRef = useRef<{ pos: THREE.Vector3; target: THREE.Vector3 } | null>(null);
  const screenshotFnRef = useRef<(() => void) | null>(null);
  const clearTrailFnRef = useRef<(() => void) | null>(null);

  const requestCamera = (preset: CameraPreset) => {
    const mode = propsRef.current.rigMode;
    let view = CAMERA_PRESETS[preset];
    if (preset === 'reset' || preset === 'iso') {
      if (mode === 'stand') view = CAMERA_PRESETS.stand;
      else if (mode === 'actuator') view = { pos: [1.18, 0.92, 1.25], target: [0.06, 0.42, 0] };
      else view = CAMERA_PRESETS.iso;
    }
    cameraGoalRef.current = {
      pos: new THREE.Vector3(...view.pos),
      target: new THREE.Vector3(...view.target),
    };
  };

  // Auto-reframe camera smoothly when switching between Stand / Combined / Actuator modes
  useEffect(() => {
    requestCamera(props.rigMode === 'stand' ? 'stand' : 'iso');
  }, [props.rigMode]);

  useEffect(() => {
    const host = canvasHostRef.current;
    if (!host) return;

    const renderer = new THREE.WebGLRenderer({
      antialias: true,
      preserveDrawingBuffer: true,
      powerPreference: 'high-performance',
    });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFShadowMap;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.12;
    renderer.setSize(host.clientWidth || 350, host.clientHeight || 260);
    host.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    scene.background = new THREE.Color('#0b1017');
    scene.fog = new THREE.Fog('#0b1017', 3.8, 9.5);

    // Offline studio PBR environment reflections via RoomEnvironment
    const pmrem = new THREE.PMREMGenerator(renderer);
    const envTex = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
    scene.environment = envTex;
    pmrem.dispose();

    const camera = new THREE.PerspectiveCamera(
      39,
      (host.clientWidth || 350) / (host.clientHeight || 260),
      0.05,
      30
    );
    camera.position.set(...CAMERA_PRESETS.stand.pos);

    const controls = new OrbitControls(camera, renderer.domElement);
    controls.enableDamping = true;
    controls.dampingFactor = 0.08;
    controls.minDistance = 0.42;
    controls.maxDistance = 4.6;
    controls.maxPolarAngle = Math.PI * 0.495;
    controls.target.set(...CAMERA_PRESETS.stand.target);
    controls.update();
    controls.addEventListener('start', () => {
      cameraGoalRef.current = null;
    });

    // Studio Lighting (extra soft bottom hemisphere fill so orange casters pop under deck!)
    scene.add(new THREE.AmbientLight('#dbeafe', 0.44));
    scene.add(new THREE.HemisphereLight('#e0f2fe', '#334155', 0.7));

    const keyLight = new THREE.DirectionalLight('#f8fafc', 2.05);
    keyLight.position.set(2.8, 4.0, 2.8);
    keyLight.castShadow = true;
    keyLight.shadow.mapSize.set(1024, 1024);
    keyLight.shadow.camera.near = 0.5;
    keyLight.shadow.camera.far = 10;
    keyLight.shadow.camera.left = -1.6;
    keyLight.shadow.camera.right = 1.6;
    keyLight.shadow.camera.top = 1.6;
    keyLight.shadow.camera.bottom = -1.6;
    keyLight.shadow.bias = -0.0004;
    scene.add(keyLight);

    const rimLight = new THREE.DirectionalLight('#7dd3fc', 0.72);
    rimLight.position.set(-2.6, 2.0, -2.2);
    scene.add(rimLight);

    // Subtle calibration floor grid
    const grid = new THREE.GridHelper(8, 32, '#334155', '#172030');
    grid.position.y = 0.001;
    scene.add(grid);

    // Build all 3D mechanical sub-assemblies
    const baseAndOverlays = buildBaseAndOverlays();
    scene.add(baseAndOverlays.baseGroup);
    scene.add(baseAndOverlays.coordGroup);
    scene.add(baseAndOverlays.standTrailLine);
    scene.add(baseAndOverlays.actuatorTrailLine);

    const smartStand = buildSmartStand();
    const lpgReg = buildLpgAndRegulator();
    smartStand.payloadMount.add(lpgReg.root);

    const standWrapper = new THREE.Group();
    standWrapper.position.y = DEFAULT_DIMENSIONS.baseHeight;
    standWrapper.add(smartStand.root);
    scene.add(standWrapper);

    const actuatorRig = buildActuatorRig();
    scene.add(actuatorRig.root);

    // Track dynamic flags to avoid redundant GPU uploads
    let lastLcdKey = '';
    let lastSection = false;
    let lastWire = false;
    let lastTrans = false;

    const allMaterials: THREE.Material[] = [
      ...smartStand.materials,
      ...lpgReg.materials,
      ...actuatorRig.materials,
    ];

    const applyMaterialFlags = (wire: boolean, trans: boolean) => {
      allMaterials.forEach((mat) => {
        if ('wireframe' in mat) {
          (mat as THREE.MeshStandardMaterial).wireframe = wire;
        }
        if (mat instanceof THREE.MeshStandardMaterial) {
          if (trans) {
            mat.transparent = true;
            mat.opacity = Math.min(mat.opacity === 1 ? 0.52 : mat.opacity, 0.52);
          } else if (mat.map === null || !mat.alphaMap) {
            // Keep decal & cutaway mats unchanged
            if (mat.color.getHexString() !== '7dd3fc' && !mat.emissiveMap) {
              mat.transparent = false;
              mat.opacity = 1;
            }
          }
          mat.needsUpdate = true;
        }
      });
    };

    screenshotFnRef.current = () => {
      renderer.render(scene, camera);
      const url = renderer.domElement.toDataURL('image/png');
      const a = document.createElement('a');
      a.href = url;
      a.download = `leakx-3d-stand-${Date.now()}.png`;
      a.click();
    };
    clearTrailFnRef.current = () => baseAndOverlays.clearTrails();

    // Smooth kinematic state
    let smX = propsRef.current.standX;
    let smY = propsRef.current.standY;
    let smR = propsRef.current.r;
    let smTheta = propsRef.current.theta;
    let smZ = propsRef.current.z;
    let smPiston = propsRef.current.pistonExt;
    let prevStandWX = 0;
    let prevStandWZ = 0;
    let trailAccum = 0;

    let lastTimeMs = performance.now();
    let rafId = 0;

    const animate = () => {
      rafId = requestAnimationFrame(animate);
      const now = performance.now();
      const dt = Math.min((now - lastTimeMs) / 1000, 0.05);
      lastTimeMs = now;
      const p = propsRef.current;

      // Mode visibility & anchoring
      const showStand = p.rigMode !== 'actuator';
      const showActuator = p.rigMode !== 'stand';
      standWrapper.visible = showStand;
      actuatorRig.root.visible = showActuator;
      baseAndOverlays.standZoneGroup.visible = showStand;

      const standAnchorX = p.rigMode === 'stand' ? 0 : 0.3;
      const standAnchorZ = p.rigMode === 'stand' ? 0 : 0.1;
      const actOriginX = p.rigMode === 'actuator' ? -0.14 : DEFAULT_DIMENSIONS.pedestalOffsetX;
      const actOriginZ = p.rigMode === 'actuator' ? 0 : DEFAULT_DIMENSIONS.pedestalOffsetZ;

      actuatorRig.root.position.set(actOriginX, DEFAULT_DIMENSIONS.baseHeight, actOriginZ);

      // Update live OLED screen only when telemetry changes
      const lcdKey = `${Math.round(p.gasPercent)}|${p.valveOpen}|${Math.round(p.batteryPercent)}|${p.estimatedDays}`;
      if (lcdKey !== lastLcdKey) {
        lastLcdKey = lcdKey;
        lpgReg.updateTelemetry(p.gasPercent, p.valveOpen, p.batteryPercent, p.estimatedDays);
      }

      if (p.sectionView !== lastSection) {
        lastSection = p.sectionView;
        actuatorRig.setSectionView(p.sectionView);
      }

      if (p.wireframe !== lastWire || p.transparent !== lastTrans) {
        lastWire = p.wireframe;
        lastTrans = p.transparent;
        applyMaterialFlags(p.wireframe, p.transparent);
      }

      // Smoothly damp stand & actuator coordinates
      smX = damp(smX, p.standX, 6.2, dt);
      smY = damp(smY, p.standY, 6.2, dt);
      smR = damp(smR, p.r, 5.5, dt);
      smTheta += shortestAngleDeltaDeg(smTheta, p.theta) * (1 - Math.exp(-5.5 * dt));
      smZ = damp(smZ, p.z, 5.5, dt);
      smPiston = damp(smPiston, p.pistonExt, 12.0, dt);

      const standW = joystickToStandMeters(smX, smY, DEFAULT_LIMITS.standRadiusMax);
      const wx = standAnchorX + standW.x;
      const wz = standAnchorZ + standW.zDepth;
      standWrapper.position.set(wx, DEFAULT_DIMENSIONS.baseHeight, wz);

      // Align floor joystick target arena beneath stand anchor
      baseAndOverlays.standZoneGroup.position.set(standAnchorX, 0, standAnchorZ);

      // Drive real swivel caster steering & spin from actual floor velocity
      const vx = dt > 0.0001 ? (wx - prevStandWX) / dt : 0;
      const vz = dt > 0.0001 ? (wz - prevStandWZ) / dt : 0;
      prevStandWX = wx;
      prevStandWZ = wz;
      smartStand.updateCasters(vx, vz, dt);

      // Exploded offsets
      smartStand.setExploded(p.explodedFactor);
      lpgReg.setExploded(p.explodedFactor);
      actuatorRig.setExploded(p.explodedFactor);

      // Update articulated R-Theta-Z actuator rig & independent piston
      actuatorRig.updatePose(smR, smTheta, smZ, smPiston);

      // Update 3D coordinate vector diagram
      baseAndOverlays.coordGroup.visible = p.showCoords && showActuator;
      if (baseAndOverlays.coordGroup.visible) {
        baseAndOverlays.updateCoords(smR, smTheta, smZ, smPiston, actOriginX, actOriginZ);
      }

      // Trajectory trails
      baseAndOverlays.standTrailLine.visible = p.showTrajectory && showStand;
      baseAndOverlays.actuatorTrailLine.visible = p.showTrajectory && showActuator;
      trailAccum += dt;
      if (trailAccum >= 0.08) {
        trailAccum = 0;
        if (Math.hypot(vx, vz) > 0.015 && showStand) {
          baseAndOverlays.pushStandPoint(wx, DEFAULT_DIMENSIONS.baseHeight + 0.014, wz);
        }
        if (showActuator) {
          const [tx, ty, tz] = computeActuatorTipThree(
            { r: smR, theta: smTheta, z: smZ },
            smPiston,
            { ...DEFAULT_DIMENSIONS, pedestalOffsetX: actOriginX, pedestalOffsetZ: actOriginZ }
          );
          if (
            Math.abs(p.r - smR) > 0.002 ||
            Math.abs(shortestAngleDeltaDeg(smTheta, p.theta)) > 0.3 ||
            Math.abs(p.z - smZ) > 0.002 ||
            Math.abs(p.pistonExt - smPiston) > 0.001
          ) {
            baseAndOverlays.pushActuatorPoint(tx, ty, tz);
          }
        }
      }

      // Smooth camera preset transition
      if (cameraGoalRef.current) {
        const t = 1 - Math.exp(-dt * 6.5);
        camera.position.lerp(cameraGoalRef.current.pos, t);
        controls.target.lerp(cameraGoalRef.current.target, t);
        if (
          camera.position.distanceTo(cameraGoalRef.current.pos) < 0.01 &&
          controls.target.distanceTo(cameraGoalRef.current.target) < 0.01
        ) {
          cameraGoalRef.current = null;
        }
      }

      controls.update();
      renderer.render(scene, camera);
    };

    animate();

    const ro = new ResizeObserver(() => {
      const w = host.clientWidth || 350;
      const h = host.clientHeight || 260;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    });
    ro.observe(host);

    return () => {
      cancelAnimationFrame(rafId);
      ro.disconnect();
      controls.dispose();
      envTex.dispose();
      renderer.dispose();
      if (renderer.domElement.parentNode === host) {
        host.removeChild(renderer.domElement);
      }
    };
  }, []);

  const toggleFullscreen = async () => {
    try {
      if (!document.fullscreenElement && wrapperRef.current) {
        await wrapperRef.current.requestFullscreen();
        setIsFullscreen(true);
      } else if (document.fullscreenElement) {
        await document.exitFullscreen();
        setIsFullscreen(false);
      }
    } catch {
      // Ignore fullscreen denial
    }
  };

  return (
    <div
      ref={wrapperRef}
      className={`relative w-full ${
        isFullscreen ? 'h-screen' : props.heightClass || 'h-[270px]'
      } rounded-2xl overflow-hidden bg-[#0b1017] border border-[#0891B2]/35 shadow-lg select-none`}
    >
      <div ref={canvasHostRef} className="w-full h-full cursor-grab active:cursor-grabbing" />

      {/* Top-Left Live Status Pill */}
      <div className="absolute top-2 left-2 px-2 py-0.5 rounded-full bg-[#08111E]/85 border border-white/15 backdrop-blur-xs flex items-center gap-1.5 text-[10px] font-bold text-white pointer-events-none">
        <span
          className={`w-1.5 h-1.5 rounded-full ${
            props.standPoweredOn ? 'bg-cyan-400 animate-pulse' : 'bg-slate-400'
          }`}
        />
        <span>{props.rigMode === 'stand' ? '3D Smart Stand' : props.rigMode === 'actuator' ? '3D R-θ-Z Rig' : '3D Stand + Rig'}</span>
      </div>

      {/* Top-Right Compact Utility Buttons */}
      <div className="absolute top-2 right-2 flex items-center gap-1">
        <button
          type="button"
          onClick={() => clearTrailFnRef.current?.()}
          title="Clear motion trail"
          aria-label="Clear motion trail"
          className="w-6 h-6 rounded-lg bg-[#08111E]/85 border border-white/15 text-white/85 hover:text-cyan-300 flex items-center justify-center cursor-pointer"
        >
          <Trash2 size={11} />
        </button>
        <button
          type="button"
          onClick={() => screenshotFnRef.current?.()}
          title="Export PNG screenshot"
          aria-label="Export PNG screenshot"
          className="w-6 h-6 rounded-lg bg-[#08111E]/85 border border-white/15 text-white/85 hover:text-cyan-300 flex items-center justify-center cursor-pointer"
        >
          <Camera size={11} />
        </button>
        <button
          type="button"
          onClick={toggleFullscreen}
          title="Toggle fullscreen"
          aria-label="Toggle fullscreen"
          className="w-6 h-6 rounded-lg bg-[#08111E]/85 border border-white/15 text-white/85 hover:text-cyan-300 flex items-center justify-center cursor-pointer"
        >
          {isFullscreen ? <Minimize2 size={11} /> : <Maximize2 size={11} />}
        </button>
      </div>

      {/* Bottom-Left Live Coordinate HUD */}
      <div className="absolute bottom-2 left-2 px-2 py-1 rounded-lg bg-[#08111E]/85 border border-white/15 backdrop-blur-xs text-[9.5px] text-white/90 tabular-nums flex items-center gap-2 pointer-events-none">
        {props.rigMode !== 'actuator' && (
          <span className="text-orange-300 font-bold">
            X:{Math.round(props.standX)} Y:{Math.round(props.standY)}
          </span>
        )}
        {props.rigMode !== 'stand' && (
          <span className="text-cyan-300 font-bold">
            R:{formatMm(props.r)} θ:{formatDeg(props.theta, 0)} Z:{formatMm(props.z)}
          </span>
        )}
      </div>

      {/* Bottom-Right Camera Presets */}
      <div className="absolute bottom-2 right-2 flex items-center gap-0.5 p-0.5 rounded-lg bg-[#08111E]/85 border border-white/15 backdrop-blur-xs">
        {(
          [
            { id: 'iso', label: 'ISO' },
            { id: 'front', label: 'F' },
            { id: 'side', label: 'S' },
            { id: 'top', label: 'T' },
          ] as const
        ).map((c) => (
          <button
            key={c.id}
            type="button"
            onClick={() => requestCamera(c.id)}
            className="px-1.5 py-0.5 rounded text-[9.5px] font-bold text-white/80 hover:text-cyan-300 hover:bg-white/10 cursor-pointer"
            title={`${c.id.toUpperCase()} camera`}
          >
            {c.label}
          </button>
        ))}
        <button
          type="button"
          onClick={() => requestCamera('reset')}
          className="p-1 rounded text-white/80 hover:text-cyan-300 hover:bg-white/10 cursor-pointer"
          title="Reset camera"
          aria-label="Reset camera"
        >
          <RotateCcw size={10} />
        </button>
      </div>
    </div>
  );
};
