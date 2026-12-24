import type {
  CartesianCoords,
  CollisionReport,
  CylindricalCoords,
  LimitViolations,
  MotionLimits,
  RigDimensions,
} from './types.ts';

export const DEG_TO_RAD = Math.PI / 180;
export const RAD_TO_DEG = 180 / Math.PI;

export function clamp(value: number, min: number, max: number): number {
  if (Number.isNaN(value)) return min;
  return Math.min(max, Math.max(min, value));
}

export function normalizeAngleDeg(deg: number): number {
  const m = deg % 360;
  return m < 0 ? m + 360 : m;
}

export function shortestAngleDeltaDeg(fromDeg: number, toDeg: number): number {
  const diff = ((toDeg - fromDeg + 540) % 360) - 180;
  return diff === -180 ? 180 : diff;
}

export function cylindricalToCartesian(c: CylindricalCoords): CartesianCoords {
  const rad = c.theta * DEG_TO_RAD;
  return {
    x: c.r * Math.cos(rad),
    y: c.r * Math.sin(rad),
    z: c.z,
  };
}

export function cartesianToCylindrical(p: CartesianCoords): CylindricalCoords {
  const r = Math.hypot(p.x, p.y);
  const theta = r < 1e-6 ? 0 : normalizeAngleDeg(Math.atan2(p.y, p.x) * RAD_TO_DEG);
  return { r, theta, z: p.z };
}

export function applyAngularLimits(
  thetaDeg: number,
  limits: MotionLimits
): { theta: number; hitMin: boolean; hitMax: boolean } {
  if (limits.thetaContinuous) {
    return { theta: normalizeAngleDeg(thetaDeg), hitMin: false, hitMax: false };
  }
  const hitMin = thetaDeg < limits.thetaMin - 1e-6;
  const hitMax = thetaDeg > limits.thetaMax + 1e-6;
  return {
    theta: clamp(thetaDeg, limits.thetaMin, limits.thetaMax),
    hitMin,
    hitMax,
  };
}

export function validateCylindricalState(
  coords: CylindricalCoords,
  pistonExt: number,
  limits: MotionLimits
): { coords: CylindricalCoords; pistonExt: number; violations: LimitViolations } {
  const rMin = coords.r < limits.rMin - 1e-6;
  const rMax = coords.r > limits.rMax + 1e-6;
  const zMin = coords.z < limits.zMin - 1e-6;
  const zMax = coords.z > limits.zMax + 1e-6;
  const strokeMin = pistonExt < limits.strokeMin - 1e-6;
  const strokeMax = pistonExt > limits.strokeMax + 1e-6;
  const ang = applyAngularLimits(coords.theta, limits);

  return {
    coords: {
      r: clamp(coords.r, limits.rMin, limits.rMax),
      theta: ang.theta,
      z: clamp(coords.z, limits.zMin, limits.zMax),
    },
    pistonExt: clamp(pistonExt, limits.strokeMin, limits.strokeMax),
    violations: {
      rMin,
      rMax,
      thetaMin: ang.hitMin,
      thetaMax: ang.hitMax,
      zMin,
      zMax,
      strokeMin,
      strokeMax,
      any: rMin || rMax || ang.hitMin || ang.hitMax || zMin || zMax || strokeMin || strokeMax,
    },
  };
}

export function computeActuatorTipThree(
  coords: CylindricalCoords,
  pistonExt: number,
  dims: RigDimensions
): [number, number, number] {
  const rad = coords.theta * DEG_TO_RAD;
  const localReach = dims.radialBaseOffset + coords.r + dims.barrelLength + pistonExt;
  const x = dims.pedestalOffsetX + localReach * Math.cos(rad);
  const zDepth = dims.pedestalOffsetZ - localReach * Math.sin(rad);
  const yUp = dims.baseHeight + dims.zBaseHeight + coords.z + 0.02;
  return [x, yUp, zDepth];
}

/** Map LEAKX Stand joystick coords (-100..+100) to floor world metres & polar (R, θ) */
export function joystickToStandMeters(
  jx: number,
  jy: number,
  maxRadiusM: number
): { x: number; zDepth: number; r: number; theta: number } {
  let nx = clamp(jx, -100, 100) / 100;
  let ny = clamp(jy, -100, 100) / 100;
  const mag = Math.hypot(nx, ny);
  if (mag > 1) {
    nx /= mag;
    ny /= mag;
  }
  const x = nx * maxRadiusM;
  const zDepth = -ny * maxRadiusM; // Joystick UP (+Y) moves toward -Z
  const r = Math.hypot(x, zDepth);
  const theta = r < 1e-6 ? 0 : normalizeAngleDeg(Math.atan2(-zDepth, x) * RAD_TO_DEG);
  return { x, zDepth, r, theta };
}

export function computeStandPedestalClearance(
  standX: number,
  standZDepth: number,
  dims: RigDimensions
): CollisionReport {
  const centerDist = Math.hypot(standX - dims.pedestalOffsetX, standZDepth - dims.pedestalOffsetZ);
  const minSafe = dims.standGuardRadius + 0.16;
  const clearanceM = centerDist - minSafe;

  if (clearanceM < 0) {
    return {
      colliding: true,
      clearanceM,
      warning: 'Stand guard rail encroaches on actuator pedestal envelope',
    };
  }
  if (clearanceM < 0.06) {
    return {
      colliding: false,
      clearanceM,
      warning: 'Low clearance between stand rail and actuator pedestal',
    };
  }
  return { colliding: false, clearanceM, warning: null };
}

export function computeCasterSteerAngle(
  vx: number,
  vzDepth: number,
  currentAngle: number
): number {
  if (Math.hypot(vx, vzDepth) < 0.002) return currentAngle;
  return Math.atan2(vx, vzDepth);
}

export function damp(current: number, target: number, lambda: number, dt: number): number {
  return current + (target - current) * (1 - Math.exp(-lambda * Math.max(0, dt)));
}

export function formatMm(meters: number, decimals = 0): string {
  return `${(meters * 1000).toFixed(decimals)} mm`;
}

export function formatDeg(deg: number, decimals = 1): string {
  return `${deg.toFixed(decimals)}°`;
}
