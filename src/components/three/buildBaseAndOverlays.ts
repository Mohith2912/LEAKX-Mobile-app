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
  const rVecArr = new Float32Array(2 * 3);
  const rVecGeo = new THREE.BufferGeometry();
  rVecGeo.setAttribute('position', new THREE.BufferAttribute(rVecArr, 3));
  const rVecLine = new THREE.Line(rVecGeo, new THREE.LineBasicMaterial({ color: '#38bdf8' }));

  const zDropArr = new Float32Array(2 * 3);
  const zDropGeo = new THREE.BufferGeometry();
  zDropGeo.setAttribute('position', new THREE.BufferAttribute(zDropArr, 3));
  const zDropLine = new THREE.Line(
    zDropGeo,
    new THREE.LineDashedMaterial({ color: '#34d399', dashSize: 0.03, gapSize: 0.02 })
  );

  const ARC_SEGMENTS = 28;
  const arcArr = new Float32Array((ARC_SEGMENTS + 1) * 3);
  const arcGeo = new THREE.BufferGeometry();
  arcGeo.setAttribute('position', new THREE.BufferAttribute(arcArr, 3));
  const arcLine = new THREE.Line(arcGeo, new THREE.LineBasicMaterial({ color: '#22d3ee' }));
  coordGroup.add(rVecLine, zDropLine, arcLine);

  // Motion Trajectory Trails (preallocated fixed buffers -> zero GC & zero WebGL warnings!)
  const MAX_TRAIL = 180;
  const standArr = new Float32Array(MAX_TRAIL * 3);
  const standGeo = new THREE.BufferGeometry();
  const standAttr = new THREE.BufferAttribute(standArr, 3);
  standGeo.setAttribute('position', standAttr);
  standGeo.setDrawRange(0, 0);
  let standCount = 0;

  const actArr = new Float32Array(MAX_TRAIL * 3);
  const actGeo = new THREE.BufferGeometry();
  const actAttr = new THREE.BufferAttribute(actArr, 3);
  actGeo.setAttribute('position', actAttr);
  actGeo.setDrawRange(0, 0);
  let actCount = 0;

  const standTrailLine = new THREE.Line(
    standGeo,
    new THREE.LineBasicMaterial({ color: '#fb923c', transparent: true, opacity: 0.92 })
  );
  standTrailLine.frustumCulled = false;

  const actuatorTrailLine = new THREE.Line(
    actGeo,
    new THREE.LineBasicMaterial({ color: '#38bdf8', transparent: true, opacity: 0.88 })
  );
  actuatorTrailLine.frustumCulled = false;

  const pushFixed = (
    arr: Float32Array,
    attr: THREE.BufferAttribute,
    geo: THREE.BufferGeometry,
    count: number,
    x: number,
    y: number,
    z: number
  ): number => {
    if (count < MAX_TRAIL) {
      arr[count * 3] = x;
      arr[count * 3 + 1] = y;
      arr[count * 3 + 2] = z;
      count += 1;
    } else {
      arr.copyWithin(0, 3);
      arr[(MAX_TRAIL - 1) * 3] = x;
      arr[(MAX_TRAIL - 1) * 3 + 1] = y;
      arr[(MAX_TRAIL - 1) * 3 + 2] = z;
    }
    attr.needsUpdate = true;
    geo.setDrawRange(0, count);
    return count;
  };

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

      rVecArr[0] = originX; rVecArr[1] = by; rVecArr[2] = originZ;
      rVecArr[3] = tipX; rVecArr[4] = by; rVecArr[5] = tipZ;
      (rVecGeo.getAttribute('position') as THREE.BufferAttribute).needsUpdate = true;

      zDropArr[0] = tipX; zDropArr[1] = by; zDropArr[2] = tipZ;
      zDropArr[3] = tipX; zDropArr[4] = tipY; zDropArr[5] = tipZ;
      (zDropGeo.getAttribute('position') as THREE.BufferAttribute).needsUpdate = true;
      zDropLine.computeLineDistances();

      const arcR = 0.24;
      for (let i = 0; i <= ARC_SEGMENTS; i++) {
        const a = (i / ARC_SEGMENTS) * (Math.max(0.05, Math.abs(thetaDeg)) * DEG_TO_RAD);
        arcArr[i * 3] = originX + arcR * Math.cos(a);
        arcArr[i * 3 + 1] = by;
        arcArr[i * 3 + 2] = originZ - arcR * Math.sin(a);
      }
      (arcGeo.getAttribute('position') as THREE.BufferAttribute).needsUpdate = true;
    },
    pushStandPoint: (x, y, z) => {
      standCount = pushFixed(standArr, standAttr, standGeo, standCount, x, y, z);
    },
    pushActuatorPoint: (x, y, z) => {
      actCount = pushFixed(actArr, actAttr, actGeo, actCount, x, y, z);
    },
    clearTrails: () => {
      standCount = 0;
      actCount = 0;
      standGeo.setDrawRange(0, 0);
      actGeo.setDrawRange(0, 0);
    },
  };
}
