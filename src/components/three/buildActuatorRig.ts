import * as THREE from 'three';
import { DEFAULT_DIMENSIONS } from '../../kinematics/types.ts';
import { DEG_TO_RAD } from '../../kinematics/cylindrical.ts';

export interface ActuatorRigHandle {
  root: THREE.Group;
  materials: THREE.Material[];
  updatePose: (r: number, thetaDeg: number, z: number, pistonExt: number) => void;
  setSectionView: (enabled: boolean) => void;
  setExploded: (factor: number) => void;
}

/**
 * Fully articulated R-Theta-Z Cylindrical Actuator Rig with true parent-child hierarchy:
 *  Pedestal Mount -> Rotational Joint (theta) -> Vertical Column + Lead Screw
 *    -> Vertical Z Carriage -> Radial Linear Rail -> Mounting Brackets (R)
 *    -> Main Actuator Barrel (cutaway optional) -> Independent Piston Head + Rod (s)
 */
export function buildActuatorRig(): ActuatorRigHandle {
  const dims = DEFAULT_DIMENSIONS;
  const colH = dims.columnHeight;
  const barrelR = dims.barrelOuterRadius;
  const barrelLen = dims.barrelLength;
  const railLen = 0.44;

  const root = new THREE.Group();
  root.name = 'actuator-rig-root';
  root.position.set(dims.pedestalOffsetX, dims.baseHeight, dims.pedestalOffsetZ);

  const darkSteelMat = new THREE.MeshStandardMaterial({ color: '#1f2937', metalness: 0.72, roughness: 0.38 });
  const midSteelMat = new THREE.MeshStandardMaterial({ color: '#475569', metalness: 0.8, roughness: 0.3 });
  const alumMat = new THREE.MeshStandardMaterial({ color: '#cbd5e1', metalness: 0.86, roughness: 0.25 });
  const chromeMat = new THREE.MeshStandardMaterial({ color: '#f8fafc', metalness: 0.96, roughness: 0.1 });
  const brassMat = new THREE.MeshStandardMaterial({ color: '#d97706', metalness: 0.86, roughness: 0.28 });
  const rubberMat = new THREE.MeshStandardMaterial({ color: '#111827', metalness: 0.1, roughness: 0.78 });
  const accentMat = new THREE.MeshStandardMaterial({ color: '#38bdf8', emissive: '#0ea5e9', emissiveIntensity: 0.85 });
  const clevisMat = new THREE.MeshStandardMaterial({ color: '#0ea5e9', metalness: 0.62, roughness: 0.28 });

  const barrelFullMat = new THREE.MeshPhysicalMaterial({
    color: '#cbd5e1',
    metalness: 0.86,
    roughness: 0.26,
  });
  const barrelCutMat = new THREE.MeshPhysicalMaterial({
    color: '#7dd3fc',
    metalness: 0.25,
    roughness: 0.22,
    transparent: true,
    opacity: 0.48,
    side: THREE.DoubleSide,
  });

  // Fixed Lower Pedestal Base
  const pedestal = new THREE.Mesh(new THREE.CylinderGeometry(0.15, 0.165, 0.04, 48), darkSteelMat);
  pedestal.position.y = 0.02;
  pedestal.castShadow = true;
  pedestal.receiveShadow = true;
  root.add(pedestal);

  const slewRing = new THREE.Mesh(new THREE.CylinderGeometry(0.132, 0.138, 0.016, 48), midSteelMat);
  slewRing.position.y = 0.042;
  root.add(slewRing);

  for (let i = 0; i < 12; i++) {
    const a = (i * Math.PI * 2) / 12;
    const bolt = new THREE.Mesh(new THREE.CylinderGeometry(0.008, 0.008, 0.01, 6), chromeMat);
    bolt.position.set(Math.cos(a) * 0.12, 0.046, Math.sin(a) * 0.12);
    root.add(bolt);
  }

  // ── THETA ROTATIONAL JOINT ──
  const thetaGroup = new THREE.Group();
  thetaGroup.position.y = 0.05;
  root.add(thetaGroup);

  const turntable = new THREE.Mesh(new THREE.CylinderGeometry(0.124, 0.128, 0.036, 48), midSteelMat);
  turntable.position.y = 0.018;
  turntable.castShadow = true;
  thetaGroup.add(turntable);

  const idxRing = new THREE.Mesh(new THREE.TorusGeometry(0.122, 0.004, 10, 48), accentMat);
  idxRing.position.y = 0.037;
  idxRing.rotation.x = Math.PI / 2;
  thetaGroup.add(idxRing);

  const pointer = new THREE.Mesh(new THREE.BoxGeometry(0.04, 0.008, 0.016), accentMat);
  pointer.position.set(0.11, 0.04, 0);
  thetaGroup.add(pointer);

  // ── SUPPORTING COLUMN FRAME ──
  const columnGroup = new THREE.Group();
  columnGroup.position.y = 0.036;
  thetaGroup.add(columnGroup);

  const spine = new THREE.Mesh(new THREE.BoxGeometry(0.052, colH, 0.145), darkSteelMat);
  spine.position.set(-0.064, colH / 2, 0);
  spine.castShadow = true;
  spine.receiveShadow = true;
  columnGroup.add(spine);

  const lowerPlate = new THREE.Mesh(new THREE.BoxGeometry(0.165, 0.03, 0.165), midSteelMat);
  lowerPlate.position.y = 0.015;
  const upperPlate = new THREE.Mesh(new THREE.BoxGeometry(0.17, 0.034, 0.168), midSteelMat);
  upperPlate.position.set(-0.004, colH - 0.017, 0);
  const motor = new THREE.Mesh(new THREE.CylinderGeometry(0.036, 0.038, 0.09, 24), darkSteelMat);
  motor.position.y = colH + 0.045;
  motor.castShadow = true;
  const motorCap = new THREE.Mesh(new THREE.CylinderGeometry(0.032, 0.032, 0.012, 24), accentMat);
  motorCap.position.y = colH + 0.092;
  columnGroup.add(lowerPlate, upperPlate, motor, motorCap);

  // Twin Chrome Guide Rods
  [0.052, -0.052].forEach((zOff) => {
    const rod = new THREE.Mesh(new THREE.CylinderGeometry(0.011, 0.011, colH - 0.04, 24), chromeMat);
    rod.position.set(0.024, colH / 2, zOff);
    rod.castShadow = true;
    columnGroup.add(rod);
  });

  // Central Lead Screw
  const leadScrew = new THREE.Group();
  leadScrew.position.set(0.006, colH / 2, 0);
  leadScrew.add(new THREE.Mesh(new THREE.CylinderGeometry(0.01, 0.01, colH - 0.05, 16), alumMat));
  for (let i = 0; i < 16; i++) {
    const th = new THREE.Mesh(new THREE.TorusGeometry(0.0108, 0.002, 6, 16), chromeMat);
    th.position.y = -colH / 2 + 0.07 + i * 0.045;
    th.rotation.x = Math.PI / 2 + 0.14;
    leadScrew.add(th);
  }
  columnGroup.add(leadScrew);

  // ── VERTICAL Z CARRIAGE ──
  const zCarriage = new THREE.Group();
  zCarriage.position.set(0.024, dims.zBaseHeight, 0);
  columnGroup.add(zCarriage);

  const zBlock = new THREE.Mesh(new THREE.BoxGeometry(0.094, 0.104, 0.156), midSteelMat);
  zBlock.castShadow = true;
  const zStripe = new THREE.Mesh(new THREE.BoxGeometry(0.004, 0.012, 0.14), accentMat);
  zStripe.position.set(0.048, 0.028, 0);
  zCarriage.add(zBlock, zStripe);

  // Cantilevered Radial Linear Rail
  const railBeam = new THREE.Mesh(new THREE.BoxGeometry(railLen, 0.026, 0.09), darkSteelMat);
  railBeam.position.set(railLen / 2 + 0.036, -0.062, 0);
  railBeam.castShadow = true;
  zCarriage.add(railBeam);

  [0.03, -0.03].forEach((zOff) => {
    const rGuide = new THREE.Mesh(new THREE.BoxGeometry(railLen - 0.02, 0.01, 0.012), chromeMat);
    rGuide.position.set(railLen / 2 + 0.036, -0.046, zOff);
    zCarriage.add(rGuide);
  });

  // ── RADIAL (R) CARRIAGE & BRACKETS ──
  const rCarriage = new THREE.Group();
  rCarriage.position.set(dims.radialBaseOffset, 0, 0);
  zCarriage.add(rCarriage);

  const saddle = new THREE.Mesh(new THREE.BoxGeometry(barrelLen + 0.035, 0.02, 0.11), midSteelMat);
  saddle.position.set(barrelLen / 2, -0.032, 0);
  saddle.castShadow = true;
  rCarriage.add(saddle);

  [0.036, barrelLen - 0.036].forEach((xOff) => {
    const brk = new THREE.Mesh(new THREE.BoxGeometry(0.024, 0.104, 0.12), alumMat);
    brk.position.set(xOff, 0.008, 0);
    brk.castShadow = true;
    rCarriage.add(brk);
  });

  // ── MAIN CYLINDRICAL ACTUATOR BARREL ──
  const barrelGroup = new THREE.Group();
  barrelGroup.position.y = 0.02;
  rCarriage.add(barrelGroup);

  const fullBarrelGeo = new THREE.CylinderGeometry(barrelR, barrelR, barrelLen - 0.04, 48);
  const cutBarrelGeo = new THREE.CylinderGeometry(
    barrelR,
    barrelR,
    barrelLen - 0.04,
    48,
    1,
    true,
    Math.PI * 0.65,
    Math.PI * 1.15
  );
  const barrelMesh = new THREE.Mesh(fullBarrelGeo, barrelFullMat);
  barrelMesh.position.x = barrelLen / 2;
  barrelMesh.rotation.z = Math.PI / 2;
  barrelMesh.castShadow = true;
  barrelGroup.add(barrelMesh);

  // Rear & Front End Caps
  const capRear = new THREE.Mesh(new THREE.BoxGeometry(0.034, 0.124, 0.124), darkSteelMat);
  capRear.position.x = 0.015;
  capRear.castShadow = true;
  const capFront = capRear.clone();
  capFront.position.x = barrelLen - 0.015;
  const gland = new THREE.Mesh(new THREE.CylinderGeometry(0.026, 0.03, 0.024, 28), brassMat);
  gland.position.x = barrelLen + 0.01;
  gland.rotation.z = Math.PI / 2;
  barrelGroup.add(capRear, capFront, gland);

  // Air Ports
  [0.015, barrelLen - 0.015].forEach((xOff) => {
    const port = new THREE.Mesh(new THREE.CylinderGeometry(0.011, 0.013, 0.026, 16), brassMat);
    port.position.set(xOff, 0.072, 0);
    barrelGroup.add(port);
  });

  // 4 Stainless Tie-Rods + Lock Nuts
  const d = 0.052;
  [
    [d, d],
    [d, -d],
    [-d, d],
    [-d, -d],
  ].forEach(([dy, dz]) => {
    const tie = new THREE.Mesh(new THREE.CylinderGeometry(0.005, 0.005, barrelLen + 0.02, 12), chromeMat);
    tie.position.set(barrelLen / 2, dy, dz);
    tie.rotation.z = Math.PI / 2;
    barrelGroup.add(tie);
    [-0.009, barrelLen + 0.009].forEach((nx) => {
      const nut = new THREE.Mesh(new THREE.CylinderGeometry(0.0095, 0.0095, 0.009, 6), chromeMat);
      nut.position.set(nx, dy, dz);
      nut.rotation.z = Math.PI / 2;
      barrelGroup.add(nut);
    });
  });

  // ── INDEPENDENT PISTON HEAD + ROD ASSEMBLY ──
  const pistonGroup = new THREE.Group();
  pistonGroup.position.x = 0.054;
  barrelGroup.add(pistonGroup);

  const head = new THREE.Mesh(
    new THREE.CylinderGeometry(dims.boreDiameter / 2, dims.boreDiameter / 2, dims.pistonHeadLength, 32),
    brassMat
  );
  head.rotation.z = Math.PI / 2;
  pistonGroup.add(head);

  [-0.012, 0.012].forEach((ox) => {
    const seal = new THREE.Mesh(new THREE.TorusGeometry(dims.boreDiameter / 2 + 0.001, 0.0038, 10, 32), rubberMat);
    seal.position.x = ox;
    seal.rotation.y = Math.PI / 2;
    pistonGroup.add(seal);
  });

  const rod = new THREE.Mesh(
    new THREE.CylinderGeometry(dims.rodDiameter / 2, dims.rodDiameter / 2, 0.33, 32),
    chromeMat
  );
  rod.position.x = 0.165;
  rod.rotation.z = Math.PI / 2;
  rod.castShadow = true;
  pistonGroup.add(rod);

  const clevis = new THREE.Mesh(new THREE.BoxGeometry(0.042, 0.036, 0.038), clevisMat);
  clevis.position.x = 0.34;
  clevis.castShadow = true;
  const pin = new THREE.Mesh(new THREE.CylinderGeometry(0.0085, 0.0085, 0.048, 20), chromeMat);
  pin.position.x = 0.35;
  pin.rotation.x = Math.PI / 2;
  pistonGroup.add(clevis, pin);

  let expFactor = 0;

  const materials: THREE.Material[] = [
    darkSteelMat,
    midSteelMat,
    alumMat,
    chromeMat,
    brassMat,
    barrelFullMat,
    barrelCutMat,
    clevisMat,
  ];

  return {
    root,
    materials,
    updatePose: (r, thetaDeg, z, pistonExt) => {
      thetaGroup.rotation.y = thetaDeg * DEG_TO_RAD;
      zCarriage.position.y = dims.zBaseHeight + z - 0.036;
      leadScrew.rotation.y = z * Math.PI * 18;
      rCarriage.position.x = dims.radialBaseOffset + r + expFactor * 0.1;
      pistonGroup.position.x = 0.054 + pistonExt + expFactor * 0.14;
    },
    setSectionView: (enabled) => {
      barrelMesh.geometry = enabled ? cutBarrelGeo : fullBarrelGeo;
      barrelMesh.material = enabled ? barrelCutMat : barrelFullMat;
    },
    setExploded: (factor) => {
      expFactor = factor;
      thetaGroup.position.y = 0.05 + factor * 0.05;
      columnGroup.position.y = 0.036 + factor * 0.07;
      barrelGroup.position.y = 0.02 + factor * 0.09;
    },
  };
}
