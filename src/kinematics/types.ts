export interface CylindricalCoords {
  /** Radial displacement in metres */
  r: number;
  /** Angular rotation around vertical axis in degrees */
  theta: number;
  /** Vertical displacement along Z column in metres */
  z: number;
}

export interface CartesianCoords {
  x: number;
  y: number;
  z: number;
}

export interface MotionLimits {
  rMin: number;
  rMax: number;
  thetaMin: number;
  thetaMax: number;
  thetaContinuous: boolean;
  zMin: number;
  zMax: number;
  strokeMin: number;
  strokeMax: number;
  standRadiusMax: number;
}

export interface RigDimensions {
  baseRadius: number;
  baseHeight: number;
  pedestalOffsetX: number;
  pedestalOffsetZ: number;
  columnHeight: number;
  zBaseHeight: number;
  radialBaseOffset: number;
  barrelLength: number;
  barrelOuterRadius: number;
  boreDiameter: number;
  rodDiameter: number;
  pistonHeadLength: number;
  standDeckRadius: number;
  standGuardRadius: number;
  standDeckHeight: number;
  standCasterRadius: number;
  cylinderRadius: number;
  cylinderHeight: number;
}

export interface LimitViolations {
  rMin: boolean;
  rMax: boolean;
  thetaMin: boolean;
  thetaMax: boolean;
  zMin: boolean;
  zMax: boolean;
  strokeMin: boolean;
  strokeMax: boolean;
  any: boolean;
}

export interface CollisionReport {
  colliding: boolean;
  clearanceM: number;
  warning: string | null;
}

export type PistonMode = 'idle' | 'extend' | 'retract' | 'reciprocate';
export type RigViewMode = 'stand' | 'combined' | 'actuator';
export type CameraPreset = 'iso' | 'front' | 'side' | 'top' | 'stand' | 'reset';

export const DEFAULT_DIMENSIONS: RigDimensions = {
  baseRadius: 0.92,
  baseHeight: 0.036,
  pedestalOffsetX: -0.46,
  pedestalOffsetZ: -0.14,
  columnHeight: 0.84,
  zBaseHeight: 0.22,
  radialBaseOffset: 0.13,
  barrelLength: 0.32,
  barrelOuterRadius: 0.052,
  boreDiameter: 0.076,
  rodDiameter: 0.026,
  pistonHeadLength: 0.044,
  standDeckRadius: 0.205,
  standGuardRadius: 0.228,
  standDeckHeight: 0.084,
  standCasterRadius: 0.026,
  cylinderRadius: 0.157,
  cylinderHeight: 0.56,
};

export const DEFAULT_LIMITS: MotionLimits = {
  rMin: 0.0,
  rMax: 0.3,
  thetaMin: 0,
  thetaMax: 360,
  thetaContinuous: true,
  zMin: 0.0,
  zMax: 0.44,
  strokeMin: 0.0,
  strokeMax: 0.2,
  standRadiusMax: 0.34,
};
