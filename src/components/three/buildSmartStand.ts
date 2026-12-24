import * as THREE from 'three';
import { DEFAULT_DIMENSIONS } from '../../kinematics/types.ts';

export interface SmartStandRig {
  root: THREE.Group;
  deckGroup: THREE.Group;
  railGroup: THREE.Group;
  casterGroup: THREE.Group;
  payloadMount: THREE.Group;
  materials: THREE.MeshStandardMaterial[];
  updateCasters: (vx: number, vz: number, dt: number) => void;
  setExploded: (factor: number) => void;
}

/**
 * Exact 3D model of the LEAKX Smart Cylinder Stand shown in the reference video:
 *  - Matte-black circular load-cell deck plate with chamfered rim & skirt
 *  - 4 chrome hex corner fasteners + washers
 *  - Double gloss-black tubular guard rail rings
 *  - 4 paired vertical steel struts (8 rods) with curved L-bends & chrome caps
 *  - 4 bright orange industrial swivel caster wheels with matte-black hub caps
 */
export function buildSmartStand(): SmartStandRig {
  const dims = DEFAULT_DIMENSIONS;
  const deckR = dims.standDeckRadius; // 0.205m
  const guardR = dims.standGuardRadius; // 0.228m
  const wheelR = dims.standCasterRadius; // 0.026m
  const wheelCenterY = wheelR;
  const deckBottomY = 0.048;
  const deckThick = 0.036;
  const deckTopY = deckBottomY + deckThick; // 0.084m

  const root = new THREE.Group();
  root.name = 'smart-cylinder-stand';
  const deckGroup = new THREE.Group();
  const railGroup = new THREE.Group();
  const casterGroup = new THREE.Group();
  const payloadMount = new THREE.Group();
  payloadMount.position.y = deckTopY;

  const deckMat = new THREE.MeshStandardMaterial({ color: '#1c1f24', metalness: 0.38, roughness: 0.46 });
  const rimMat = new THREE.MeshStandardMaterial({ color: '#2b3038', metalness: 0.55, roughness: 0.36 });
  const skirtMat = new THREE.MeshStandardMaterial({ color: '#111317', metalness: 0.35, roughness: 0.6 });
  const chromeMat = new THREE.MeshStandardMaterial({ color: '#e5e7eb', metalness: 0.94, roughness: 0.18 });
  const washerMat = new THREE.MeshStandardMaterial({ color: '#9ca3af', metalness: 0.85, roughness: 0.28 });
  const railMat = new THREE.MeshStandardMaterial({ color: '#0f1115', metalness: 0.72, roughness: 0.26 });
  const forkMat = new THREE.MeshStandardMaterial({ color: '#ea580c', metalness: 0.18, roughness: 0.36 });
  const wheelMat = new THREE.MeshStandardMaterial({ color: '#fb923c', metalness: 0.08, roughness: 0.44 });
  const hubMat = new THREE.MeshStandardMaterial({ color: '#18181b', metalness: 0.35, roughness: 0.45 });
  const plateMat = new THREE.MeshStandardMaterial({ color: '#374151', metalness: 0.78, roughness: 0.35 });

  const materials = [deckMat, rimMat, skirtMat, chromeMat, washerMat, railMat, forkMat, wheelMat, hubMat, plateMat];

  // Circular Load-Cell Deck
  const deckMesh = new THREE.Mesh(new THREE.CylinderGeometry(deckR, deckR * 0.99, deckThick, 64), deckMat);
  deckMesh.position.y = deckBottomY + deckThick / 2;
  deckMesh.castShadow = true;
  deckMesh.receiveShadow = true;
  deckGroup.add(deckMesh);

  const rimMesh = new THREE.Mesh(new THREE.TorusGeometry(deckR - 0.003, 0.0045, 14, 64), rimMat);
  rimMesh.position.y = deckTopY - 0.002;
  rimMesh.rotation.x = Math.PI / 2;
  deckGroup.add(rimMesh);

  const skirtMesh = new THREE.Mesh(new THREE.CylinderGeometry(deckR * 0.93, deckR * 0.9, 0.012, 48), skirtMat);
  skirtMesh.position.y = deckBottomY - 0.006;
  skirtMesh.castShadow = true;
  deckGroup.add(skirtMesh);

  // 4 Chrome Hex Corner Fasteners
  const boltR = deckR * 0.72;
  [45, 135, 225, 315].forEach((deg) => {
    const a = (deg * Math.PI) / 180;
    const g = new THREE.Group();
    g.position.set(Math.cos(a) * boltR, deckTopY + 0.005, Math.sin(a) * boltR);
    const washer = new THREE.Mesh(new THREE.CylinderGeometry(0.013, 0.013, 0.0025, 24), washerMat);
    washer.position.y = -0.0035;
    const nut = new THREE.Mesh(new THREE.CylinderGeometry(0.01, 0.01, 0.008, 6), chromeMat);
    nut.position.y = 0.001;
    nut.castShadow = true;
    const stud = new THREE.Mesh(new THREE.CylinderGeometry(0.0052, 0.0052, 0.005, 16), chromeMat);
    stud.position.y = 0.004;
    g.add(washer, nut, stud);
    deckGroup.add(g);
  });

  // Double Gloss-Black Tubular Guard Rail Rings
  const upperRing = new THREE.Mesh(new THREE.TorusGeometry(guardR, 0.0062, 16, 72), railMat);
  upperRing.position.y = 0.146;
  upperRing.rotation.x = Math.PI / 2;
  upperRing.castShadow = true;
  railGroup.add(upperRing);

  const lowerRing = new THREE.Mesh(new THREE.TorusGeometry(guardR - 0.004, 0.0058, 16, 72), railMat);
  lowerRing.position.y = deckBottomY + 0.006;
  lowerRing.rotation.x = Math.PI / 2;
  lowerRing.castShadow = true;
  railGroup.add(lowerRing);

  // 4 Paired Vertical Struts (8 curved L-bend tubes)
  const strutAngles: number[] = [];
  [45, 135, 225, 315].forEach((c) => {
    strutAngles.push(((c - 7.5) * Math.PI) / 180);
    strutAngles.push(((c + 7.5) * Math.PI) / 180);
  });

  strutAngles.forEach((a) => {
    const cos = Math.cos(a);
    const sin = Math.sin(a);
    const curve = new THREE.CatmullRomCurve3(
      [
        new THREE.Vector3(cos * (deckR * 0.85), deckBottomY + 0.004, sin * (deckR * 0.85)),
        new THREE.Vector3(cos * guardR, deckBottomY + 0.004, sin * guardR),
        new THREE.Vector3(cos * guardR, deckBottomY + 0.022, sin * guardR),
        new THREE.Vector3(cos * guardR, 0.146, sin * guardR),
      ],
      false,
      'catmullrom',
      0.25
    );
    const tube = new THREE.Mesh(new THREE.TubeGeometry(curve, 16, 0.0055, 10, false), railMat);
    tube.castShadow = true;
    railGroup.add(tube);

    const cap = new THREE.Mesh(new THREE.CylinderGeometry(0.0048, 0.0048, 0.005, 12), chromeMat);
    cap.position.set(cos * guardR, 0.149, sin * guardR);
    railGroup.add(cap);
  });

  // 4 Bright Orange Swivel Caster Wheels (dynamic steer + spin!)
  const swivelRefs: THREE.Group[] = [];
  const wheelRefs: THREE.Mesh[] = [];
  const casterR = deckR * 0.76;

  [40, 140, 220, 320].forEach((deg) => {
    const a = (deg * Math.PI) / 180;
    const pivot = new THREE.Group();
    pivot.position.set(Math.cos(a) * casterR, 0, Math.sin(a) * casterR);

    const plate = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.022, 0.006, 20), plateMat);
    plate.position.y = deckBottomY - 0.006;

    const hood = new THREE.Mesh(
      new THREE.CylinderGeometry(wheelR + 0.007, wheelR + 0.007, 0.026, 28, 1, false, 0, Math.PI),
      forkMat
    );
    hood.position.set(0, wheelCenterY + 0.005, -0.003);
    hood.castShadow = true;

    const shroudL = new THREE.Mesh(new THREE.BoxGeometry(0.0055, 0.032, 0.036), forkMat);
    shroudL.position.set(-0.0125, wheelCenterY + 0.006, 0);
    const shroudR = shroudL.clone();
    shroudR.position.x = 0.0125;

    const wheel = new THREE.Mesh(new THREE.CylinderGeometry(wheelR, wheelR, 0.02, 28), wheelMat);
    wheel.position.y = wheelCenterY;
    wheel.rotation.z = Math.PI / 2;
    wheel.castShadow = true;
    wheel.receiveShadow = true;

    const capL = new THREE.Mesh(new THREE.CylinderGeometry(0.0125, 0.0125, 0.004, 20), hubMat);
    capL.position.set(-0.0155, wheelCenterY, 0);
    capL.rotation.z = Math.PI / 2;
    const capR = capL.clone();
    capR.position.x = 0.0155;

    pivot.add(plate, hood, shroudL, shroudR, wheel, capL, capR);
    casterGroup.add(pivot);
    swivelRefs.push(pivot);
    wheelRefs.push(wheel);
  });

  root.add(deckGroup, railGroup, casterGroup, payloadMount);

  let steerYaw = Math.PI * 0.25;
  let wheelSpin = 0;

  return {
    root,
    deckGroup,
    railGroup,
    casterGroup,
    payloadMount,
    materials,
    updateCasters: (vx, vz, dt) => {
      const speed = Math.hypot(vx, vz);
      if (speed > 0.004) {
        const target = Math.atan2(vx, vz);
        let diff = target - steerYaw;
        while (diff > Math.PI) diff -= Math.PI * 2;
        while (diff < -Math.PI) diff += Math.PI * 2;
        steerYaw += diff * Math.min(1, dt * 10);
        wheelSpin += (speed * dt) / wheelR;
      }
      swivelRefs.forEach((g) => {
        g.rotation.y = steerYaw;
      });
      wheelRefs.forEach((w) => {
        w.rotation.x = wheelSpin;
      });
    },
    setExploded: (factor) => {
      deckGroup.position.y = factor * 0.06;
      railGroup.position.y = factor * 0.18;
      casterGroup.position.y = -factor * 0.05;
      payloadMount.position.y = deckTopY + factor * 0.26;
    },
  };
}
