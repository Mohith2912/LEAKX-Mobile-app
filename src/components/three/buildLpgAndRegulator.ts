import * as THREE from 'three';
import {
  createLpgDecalTexture,
  createPowderCoatBumpTexture,
  drawRegulatorLcd,
} from './proceduralTextures.ts';

export interface LpgAndRegulatorRig {
  root: THREE.Group;
  cylinderGroup: THREE.Group;
  regulatorGroup: THREE.Group;
  materials: THREE.Material[];
  updateTelemetry: (gasPct: number, valveOpen: boolean, batteryPct: number, estDays: number | null) => void;
  setExploded: (factor: number) => void;
}

/**
 * Exact 3D Red 14.2 kg LPG Cylinder + LEAKX Smart Gas Regulator with live blue OLED LCD.
 */
export function buildLpgAndRegulator(): LpgAndRegulatorRig {
  const root = new THREE.Group();
  root.name = 'lpg-and-regulator';
  const cylinderGroup = new THREE.Group();
  cylinderGroup.name = 'lpg-cylinder';
  const regulatorGroup = new THREE.Group();
  regulatorGroup.name = 'smart-regulator';
  regulatorGroup.position.y = 0.492;

  const bumpTex = createPowderCoatBumpTexture();
  const lpgTex = createLpgDecalTexture();

  const bodyMat = new THREE.MeshStandardMaterial({
    color: '#b91c1c',
    metalness: 0.26,
    roughness: 0.42,
    bumpMap: bumpTex,
    bumpScale: 0.0022,
  });
  const bodyDoubleMat = bodyMat.clone();
  bodyDoubleMat.side = THREE.DoubleSide;

  const chromeMat = new THREE.MeshStandardMaterial({ color: '#d4d4d8', metalness: 0.88, roughness: 0.24 });
  const brassMat = new THREE.MeshStandardMaterial({ color: '#ca8a04', metalness: 0.88, roughness: 0.26 });
  const blackMat = new THREE.MeshStandardMaterial({ color: '#111318', metalness: 0.42, roughness: 0.48 });
  const decalMat = new THREE.MeshStandardMaterial({
    map: lpgTex,
    transparent: true,
    roughness: 0.35,
    metalness: 0.05,
    depthWrite: false,
  });

  // ── RED 14.2 KG LPG CYLINDER ──
  const tankPts = [
    new THREE.Vector2(0.0, 0.045),
    new THREE.Vector2(0.095, 0.045),
    new THREE.Vector2(0.138, 0.068),
    new THREE.Vector2(0.154, 0.112),
    new THREE.Vector2(0.157, 0.155),
    new THREE.Vector2(0.157, 0.228),
    new THREE.Vector2(0.16, 0.236),
    new THREE.Vector2(0.157, 0.244),
    new THREE.Vector2(0.157, 0.34),
    new THREE.Vector2(0.152, 0.375),
    new THREE.Vector2(0.132, 0.412),
    new THREE.Vector2(0.095, 0.438),
    new THREE.Vector2(0.045, 0.452),
    new THREE.Vector2(0.032, 0.46),
    new THREE.Vector2(0.032, 0.478),
    new THREE.Vector2(0.0, 0.478),
  ];
  const tank = new THREE.Mesh(new THREE.LatheGeometry(tankPts, 64), bodyMat);
  tank.castShadow = true;
  tank.receiveShadow = true;
  cylinderGroup.add(tank);

  // Slotted Foot Ring
  const footRim = new THREE.Mesh(new THREE.CylinderGeometry(0.128, 0.13, 0.016, 48, 1, true), bodyDoubleMat);
  footRim.position.y = 0.008;
  footRim.castShadow = true;
  cylinderGroup.add(footRim);

  const footBase = new THREE.Mesh(new THREE.TorusGeometry(0.129, 0.005, 10, 48), bodyMat);
  footBase.position.y = 0.004;
  footBase.rotation.x = Math.PI / 2;
  cylinderGroup.add(footBase);

  for (let i = 0; i < 6; i++) {
    const seg = new THREE.Mesh(
      new THREE.CylinderGeometry(0.128, 0.128, 0.044, 12, 1, true, 0, Math.PI / 4.3),
      bodyDoubleMat
    );
    seg.position.y = 0.036;
    seg.rotation.y = (i * Math.PI) / 3;
    seg.castShadow = true;
    cylinderGroup.add(seg);
  }

  // Collar Base & Brass Bung
  const collarRing = new THREE.Mesh(new THREE.CylinderGeometry(0.036, 0.04, 0.012, 24), chromeMat);
  collarRing.position.y = 0.464;
  const bung = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.025, 0.032, 6), brassMat);
  bung.position.y = 0.484;
  cylinderGroup.add(collarRing, bung);

  // White Flame LPG Emblem Curved Decal
  const decal = new THREE.Mesh(
    new THREE.CylinderGeometry(0.1588, 0.1588, 0.135, 32, 1, true, 0, 1.04),
    decalMat
  );
  decal.position.y = 0.272;
  decal.rotation.y = -0.52;
  cylinderGroup.add(decal);

  // 3 Vertical Collar Struts & Top Carry Handle Ring (elevated above OLED screen window!)
  [Math.PI / 6, (5 * Math.PI) / 6, (3 * Math.PI) / 2].forEach((a) => {
    const strut = new THREE.Mesh(new THREE.BoxGeometry(0.024, 0.21, 0.012), bodyMat);
    strut.position.set(Math.cos(a) * 0.104, 0.53, Math.sin(a) * 0.104);
    strut.rotation.y = -a;
    strut.castShadow = true;
    cylinderGroup.add(strut);
  });

  const handleRing = new THREE.Mesh(new THREE.TorusGeometry(0.104, 0.0135, 18, 56), bodyMat);
  handleRing.position.y = 0.635;
  handleRing.rotation.x = Math.PI / 2;
  handleRing.castShadow = true;
  cylinderGroup.add(handleRing);

  // ── LEAKX SMART GAS REGULATOR ──
  const lowerClamp = new THREE.Mesh(new THREE.CylinderGeometry(0.044, 0.047, 0.016, 40), chromeMat);
  lowerClamp.position.y = 0.008;
  lowerClamp.castShadow = true;

  const solenoidBody = new THREE.Mesh(new THREE.CylinderGeometry(0.032, 0.028, 0.04, 32), blackMat);
  solenoidBody.position.y = 0.036;
  solenoidBody.castShadow = true;

  const neckFlange = new THREE.Mesh(new THREE.CylinderGeometry(0.042, 0.034, 0.012, 32), blackMat);
  neckFlange.position.y = 0.056;

  // Gas Outlet Nozzle Port
  const nozzleGroup = new THREE.Group();
  nozzleGroup.position.set(-0.032, 0.04, 0.018);
  nozzleGroup.rotation.set(0, -0.5, Math.PI / 2);
  const nozzle = new THREE.Mesh(new THREE.CylinderGeometry(0.0085, 0.011, 0.028, 18), blackMat);
  const nozzleTip = new THREE.Mesh(new THREE.CylinderGeometry(0.006, 0.006, 0.008, 14), brassMat);
  nozzleTip.position.y = 0.014;
  nozzleGroup.add(nozzle, nozzleTip);

  // Brushed Aluminum OLED Housing
  const lcdHousing = new THREE.Mesh(new THREE.CylinderGeometry(0.068, 0.068, 0.036, 48), chromeMat);
  lcdHousing.position.y = 0.08;
  lcdHousing.castShadow = true;

  // Curved Live Blue OLED Wrap Display
  const lcdCanvas = document.createElement('canvas');
  lcdCanvas.width = 768;
  lcdCanvas.height = 148;
  drawRegulatorLcd(lcdCanvas, 100, true, 91, 37);
  const lcdTex = new THREE.CanvasTexture(lcdCanvas);
  lcdTex.colorSpace = THREE.SRGBColorSpace;
  lcdTex.anisotropy = 4;

  const lcdMat = new THREE.MeshStandardMaterial({
    map: lcdTex,
    emissiveMap: lcdTex,
    emissive: '#3b82f6',
    emissiveIntensity: 0.72,
    roughness: 0.18,
    metalness: 0.08,
  });
  const lcdScreen = new THREE.Mesh(
    new THREE.CylinderGeometry(0.0688, 0.0688, 0.029, 48, 1, true, 0, Math.PI * 0.82),
    lcdMat
  );
  lcdScreen.position.y = 0.08;
  lcdScreen.rotation.y = -Math.PI * 0.41;

  const topBezel = new THREE.Mesh(new THREE.TorusGeometry(0.066, 0.0035, 12, 48), chromeMat);
  topBezel.position.y = 0.098;
  topBezel.rotation.x = Math.PI / 2;

  const pushCap = new THREE.Mesh(
    new THREE.CylinderGeometry(0.011, 0.015, 0.014, 24),
    new THREE.MeshPhysicalMaterial({ color: '#e2e8f0', metalness: 0.25, roughness: 0.15, transmission: 0.25 })
  );
  pushCap.position.y = 0.105;

  const ledMat = new THREE.MeshStandardMaterial({
    color: '#22d3ee',
    emissive: '#22d3ee',
    emissiveIntensity: 1.6,
  });
  const led = new THREE.Mesh(new THREE.SphereGeometry(0.0038, 12, 12), ledMat);
  led.position.set(0.036, 0.101, 0.022);

  regulatorGroup.add(lowerClamp, solenoidBody, neckFlange, nozzleGroup, lcdHousing, lcdScreen, topBezel, pushCap, led);
  root.add(cylinderGroup, regulatorGroup);

  const materials: THREE.Material[] = [bodyMat, bodyDoubleMat, chromeMat, brassMat, blackMat, lcdMat];

  return {
    root,
    cylinderGroup,
    regulatorGroup,
    materials,
    updateTelemetry: (gasPct, valveOpen, batteryPct, estDays) => {
      drawRegulatorLcd(lcdCanvas, gasPct, valveOpen, batteryPct, estDays);
      lcdTex.needsUpdate = true;
      ledMat.color.set(valveOpen ? '#22d3ee' : '#f59e0b');
      ledMat.emissive.set(valveOpen ? '#22d3ee' : '#f59e0b');
    },
    setExploded: (factor) => {
      regulatorGroup.position.y = 0.492 + factor * 0.2;
    },
  };
}
