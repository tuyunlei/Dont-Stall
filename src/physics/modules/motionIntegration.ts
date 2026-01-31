import { ChassisConfig, FeelConfig } from '../../config/types';
import { smoothstep } from '../../utils/math';
import { PHYSICS_CONSTANTS } from '../constants';

import { LoadDistribution, MotionResult, TireForcesResult } from './chassisTypes';

interface CurrentPose {
  vx: number;
  vy: number;
  r: number;
  heading: number;
  x: number;
  y: number;
}

export const integrateMotion = (
  currentPose: CurrentPose,
  forces: TireForcesResult,
  loads: LoadDistribution,
  steerAngle: number,
  effectiveLongMass: number,
  config: ChassisConfig,
  dt: number
): MotionResult => {
  const { vx, vy, r } = currentPose;
  const mass_long = config.mass + effectiveLongMass;
  const mass_lat = config.mass;

  const sinS = Math.sin(steerAngle);
  const cosS = Math.cos(steerAngle);

  const F_aero = -config.dragCoefficient * vx * Math.abs(vx);
  const F_roll =
    -config.rollingResistance * config.mass * PHYSICS_CONSTANTS.GRAVITY * Math.sign(vx);

  const Fx_total =
    forces.Fx_f * cosS + forces.Fx_r - forces.Fy_f * sinS + F_aero + F_roll + loads.weightLong;
  const Fy_total = forces.Fy_f * cosS + forces.Fy_r + forces.Fx_f * sinS;
  const Mz_total =
    (forces.Fy_f * cosS + forces.Fx_f * sinS) * config.cgToFront - forces.Fy_r * config.cgToRear;

  const ax = Fx_total / mass_long + vy * r;
  const ay = Fy_total / mass_lat - vx * r;
  const alpha = Mz_total / config.momentOfInertia;

  return {
    vx: vx + ax * dt,
    vy: vy + ay * dt,
    r: r + alpha * dt,
    ax,
    ay,
  };
};

export const blendKinematics = (
  dynResult: { vx: number; vy: number; r: number },
  steerAngle: number,
  config: ChassisConfig,
  feel: FeelConfig
): { vx: number; vy: number; r: number } => {
  const blendFactor = smoothstep(
    feel.lowSpeedBlendStart,
    feel.lowSpeedBlendEnd,
    Math.abs(dynResult.vx)
  );

  if (blendFactor >= 1.0) return dynResult;

  const beta = Math.atan((config.cgToRear / config.wheelBase) * Math.tan(steerAngle));
  const vy_kin = dynResult.vx * Math.tan(beta);
  const r_kin = (dynResult.vx * Math.cos(beta) * Math.tan(steerAngle)) / config.wheelBase;

  return {
    vx: dynResult.vx,
    vy: vy_kin * (1 - blendFactor) + dynResult.vy * blendFactor,
    r: r_kin * (1 - blendFactor) + dynResult.r * blendFactor,
  };
};
