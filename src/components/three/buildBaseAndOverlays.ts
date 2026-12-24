import * as THREE from 'three';
import { DEFAULT_DIMENSIONS, DEFAULT_LIMITS } from '../../kinematics/types.ts';
import { DEG_TO_RAD } from '../../kinematics/cylindrical.ts';
import { createPolarBaseTexture } from './proceduralTextures.ts';

export interface BaseAndOverlaysHandle {
  baseGroup: THREE.Group;
  standZoneGroup: THREE.Group;
  coordGroup: THREE.Group;
  standTrailLine: THREE.Line;
  actuatorTrailLine: THREE.Line;
  updateCoords: (r: number, thetaDeg: number, z: number, pistonExt: number, originX: number, originZ: number) => void;
  pushStandPoint: (x: number, y: number, z: number) => void;
  pushActuatorPoint: (x: number, y: number, z: number) => void;
  clearTrails: () => void;
}

export function buildBaseAndOverlays(): BaseAndOverlaysHandle {
  const dims = DEFAULT_DIMENSIONS;
  const baseGroup = new THREE.Group();
  baseGroup.name = 'base-platform';

  const polarTex = createPolarBaseTexture();
  const stageMat = new THREE.MeshStandardMaterial({
    map: polarTex,
    metalness: 0.48,
    roughness: 0.56,
  });
  const stage = new THREE.Mesh(
    new THREE.CylinderGeometry(dims.baseRadius, dims.baseRadius + 0.025, dims.baseHeight, 72),
    stageMat
  );
  stage.position.y = dims.baseHeight / 2;
  stage.receiveShadow = true;
  stage.castShadow = true;
  baseGroup.add(stage);

  const rim = new THREE.Mesh(
    new THREE.TorusGeometry(dims.baseRadius + 0.004, 0.007, 14, 96),
    new THREE.MeshStandardMaterial({ color: '#334155', metalness: 0.82, roughness: 0.3 })
  );
  rim.position.y = dims.baseHeight - 0.003;
  rim.rotation.x = Math.PI / 2;
  baseGroup.add(rim);

  // Anchor Bolts
  const boltMat = new THREE.MeshStandardMaterial({ color: '#cbd5e1', metalness: 0.92, roughness: 0.22 });
  for (let i = 0; i < 12; i++) {
    const a = (i * Math.PI * 2) / 12;
    const b = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.012, 0.009, 6), boltMat);
    b.position.set(Math.cos(a) * (dims.baseRadius - 0.045), dims.baseHeight + 0.004, Math.sin(a) * (dims.baseRadius - 0.045));
    baseGroup.add(b);
  }

  // Concentric Dashed Joystick Operating Arena (matches attached video!)
  const standZoneGroup = new THREE.Group();
  const ringY = dims.baseHeight + 0.003;
  [0.5, 1.0].forEach((scale, idx) => {
    const r = DEFAULT_LIMITS.standRadiusMax * scale;
    const pts: THREE.Vector3[] = [];
    for (let i = 0; i <= 64; i++) {
      const a = (i / 64) * Math.PI * 2;
      pts.push(new THREE.Vector3(Math.cos(a) * r, ringY, Math.sin(a) * r));
    }
    const geo = new THREE.BufferGeometry().setFromPoints(pts);
    const mat = new THREE.LineDashedMaterial({
      color: idx === 1 ? '#22d3ee' : '#38bdf8',
      dashSize: 0.04,
      gapSize: 0.025,
      transparent: true,
      opacity: idx === 1 ? 0.65 : 0.35,
    });
    const line = new THREE.Line(geo, mat);
    line.computeLineDistances();
    standZoneGroup.add(line);
  });

  // Crosshair axes on floor arena
  const maxR = DEFAULT_LIMITS.standRadiusMax;
  const crossMat = new THREE.LineBasicMaterial({ color: '#38bdf8', transparent: true, opacity: 0.28 });
  standZoneGroup.add(
    new THREE.Line(
      new THREE.BufferGeometry().setFromPoints([
        new THREE.Vector3(-maxR, ringY, 0),
        new THREE.Vector3(maxR, ringY, 0),
      ]),
      crossMat
    ),
    new THREE.Line(
      new THREE.BufferGeometry().setFromPoints([
        new THREE.Vector3(0, ringY, -maxR),
        new THREE.Vector3(0, ringY, maxR),
      ]),
      crossMat
    )
  );
  baseGroup.add(standZoneGroup);

  // Coordinate System Vector Overlay (R, Theta arc, Z vertical line)
  const coordGroup = new THREE.Group();
  coordGroup.visible = false;
  const rVecLine = new THREE.Line(
    new THREE.BufferGeometry(),
    new THREE.LineBasicMaterial({ color: '#38bdf8' })
  );
  const zDropLine = new THREE.Line(
    new THREE.BufferGeometry(),
    new THREE.LineDashedMaterial({ color: '#34d399', dashSize: 0.03, gapSize: 0.02 })
  );
  const arcLine = new THREE.Line(
    new THREE.BufferGeometry(),
    new THREE.LineBasicMaterial({ color: '#22d3ee' })
  );
  coordGroup.add(rVecLine, zDropLine, arcLine);

  // Motion Trajectory Trails
  const standTrailArr: THREE.Vector3[] = [];
  const actTrailArr: THREE.Vector3[] = [];

  const standTrailLine = new THREE.Line(
    new THREE.BufferGeometry(),
    new THREE.LineBasicMaterial({ color: '#fb923c', transparent: true, opacity: 0.9 })
  );
  const actuatorTrailLine = new THREE.Line(
    new THREE.BufferGeometry(),
    new THREE.LineBasicMaterial({ color: '#38bdf8', transparent: true, opacity: 0.85 })
  );

  return {
    baseGroup,
    standZoneGroup,
    coordGroup,
    standTrailLine,
    actuatorTrailLine,
    updateCoords: (r, thetaDeg, z, pistonExt, originX, originZ) => {
      const by = dims.baseHeight + 0.012;
      const rad = thetaDeg * DEG_TO_RAD;
      const reach = dims.radialBaseOffset + r + dims.barrelLength + pistonExt;
      const tipX = originX + reach * Math.cos(rad);
      const tipZ = originZ - reach * Math.sin(rad);
      const tipY = dims.baseHeight + dims.zBaseHeight + z + 0.02;

      rVecLine.geometry.setFromPoints([
        new THREE.Vector3(originX, by, originZ),
        new THREE.Vector3(tipX, by, tipZ),
      ]);
      zDropLine.geometry.setFromPoints([
        new THREE.Vector3(tipX, by, tipZ),
        new THREE.Vector3(tipX, tipY, tipZ),
      ]);
      zDropLine.computeLineDistances();

      const arcPts: THREE.Vector3[] = [];
      const arcR = 0.24;
      const steps = 28;
      for (let i = 0; i <= steps; i++) {
        const a = (i / steps) * (Math.max(0.05, Math.abs(thetaDeg)) * DEG_TO_RAD);
        arcPts.push(new THREE.Vector3(originX + arcR * Math.cos(a), by, originZ - arcR * Math.sin(a)));
      }
      arcLine.geometry.setFromPoints(arcPts);
    },
    pushStandPoint: (x, y, z) => {
      standTrailArr.push(new THREE.Vector3(x, y, z));
      if (standTrailArr.length > 180) standTrailArr.shift();
      standTrailLine.geometry.setFromPoints(standTrailArr);
    },
    pushActuatorPoint: (x, y, z) => {
      actTrailArr.push(new THREE.Vector3(x, y, z));
      if (actTrailArr.length > 180) actTrailArr.shift();
      actuatorTrailLine.geometry.setFromPoints(actTrailArr);
    },
    clearTrails: () => {
      standTrailArr.length = 0;
      actTrailArr.length = 0;
      standTrailLine.geometry.setFromPoints([]);
      actuatorTrailLine.geometry.setFromPoints([]);
    },
  };
}
