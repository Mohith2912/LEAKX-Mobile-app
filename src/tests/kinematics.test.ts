import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import {
  applyAngularLimits,
  cartesianToCylindrical,
  clamp,
  computeActuatorTipThree,
  computeCasterSteerAngle,
  computeStandPedestalClearance,
  cylindricalToCartesian,
  joystickToStandMeters,
  normalizeAngleDeg,
  shortestAngleDeltaDeg,
  validateCylindricalState,
} from '../kinematics/cylindrical.ts';
import { DEFAULT_DIMENSIONS, DEFAULT_LIMITS } from '../kinematics/types.ts';

function assertClose(actual: number, expected: number, eps = 1e-4) {
  assert.ok(
    Math.abs(actual - expected) <= eps,
    `Expected ${actual} to be within ${eps} of ${expected}`
  );
}

describe('LEAKX 3D cylindrical kinematics', () => {
  it('round-trips cylindrical <-> cartesian coordinates', () => {
    const input = { r: 0.22, theta: 53.13, z: 0.31 };
    const back = cartesianToCylindrical(cylindricalToCartesian(input));
    assertClose(back.r, input.r);
    assertClose(back.theta, input.theta, 0.05);
    assertClose(back.z, input.z);
  });

  it('normalizes negative and >360 angles cleanly', () => {
    assertClose(normalizeAngleDeg(-45), 315);
    assertClose(normalizeAngleDeg(405), 45);
    assertClose(normalizeAngleDeg(360), 0);
  });

  it('computes shortest signed delta across 0/360 wrap', () => {
    assertClose(shortestAngleDeltaDeg(350, 10), 20);
    assertClose(shortestAngleDeltaDeg(10, 350), -20);
  });

  it('clamps R, Theta, Z, and piston stroke against mechanical limits', () => {
    const res = validateCylindricalState(
      { r: 0.85, theta: 390, z: -0.1 },
      0.5,
      { ...DEFAULT_LIMITS, thetaContinuous: false, thetaMin: 0, thetaMax: 180 }
    );
    assert.equal(res.coords.r, DEFAULT_LIMITS.rMax);
    assert.equal(res.coords.theta, 180);
    assert.equal(res.coords.z, DEFAULT_LIMITS.zMin);
    assert.equal(res.pistonExt, DEFAULT_LIMITS.strokeMax);
    assert.equal(res.violations.any, true);
  });

  it('allows continuous rotation when thetaContinuous is true', () => {
    const ang = applyAngularLimits(-30, { ...DEFAULT_LIMITS, thetaContinuous: true });
    assertClose(ang.theta, 330);
    assert.equal(ang.hitMin, false);
    assert.equal(ang.hitMax, false);
  });

  it('extends piston rod independently along cylinder longitudinal axis', () => {
    const baseTip = computeActuatorTipThree({ r: 0.14, theta: 0, z: 0.2 }, 0.0, DEFAULT_DIMENSIONS);
    const extTip = computeActuatorTipThree({ r: 0.14, theta: 0, z: 0.2 }, 0.12, DEFAULT_DIMENSIONS);
    assertClose(extTip[0] - baseTip[0], 0.12);
    assertClose(extTip[1], baseTip[1]);
    assertClose(extTip[2], baseTip[2]);
  });

  it('maps joystick coordinates inside circular stand boundary', () => {
    const pos = joystickToStandMeters(100, 100, DEFAULT_LIMITS.standRadiusMax);
    assert.ok(pos.r <= DEFAULT_LIMITS.standRadiusMax + 1e-5);
    assert.ok(pos.x > 0);
    assert.ok(pos.zDepth < 0);
  });

  it('computes stand-pedestal clearance and warns on overlap', () => {
    const overlap = computeStandPedestalClearance(
      DEFAULT_DIMENSIONS.pedestalOffsetX + 0.05,
      DEFAULT_DIMENSIONS.pedestalOffsetZ,
      DEFAULT_DIMENSIONS
    );
    assert.equal(overlap.colliding, true);
    assert.ok(overlap.warning !== null);

    const safe = computeStandPedestalClearance(0.22, 0.08, DEFAULT_DIMENSIONS);
    assert.equal(safe.colliding, false);
  });

  it('computes swivel caster steer angle from velocity vector', () => {
    assertClose(computeCasterSteerAngle(0.2, 0, 0), Math.PI / 2);
    assertClose(computeCasterSteerAngle(0, 0, 1.1), 1.1);
    assert.equal(clamp(10, 0, 3), 3);
  });
});
