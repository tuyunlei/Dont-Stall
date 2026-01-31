import { ChassisConfig } from '../../config/types';
import { limitVector, softSaturation } from '../../utils/math';
import { TIRE_CONSTANTS } from '../constants';
import { StoppingState } from '../types';

import { ChassisForces, LoadDistribution, TireForcesResult } from './chassisTypes';

export const computeTireForces = (
  localVelocity: { x: number; y: number },
  angularVelocity: number,
  steerAngle: number,
  loads: LoadDistribution,
  inputs: ChassisForces,
  config: ChassisConfig,
  stoppingState: StoppingState
): TireForcesResult => {
  const vx = localVelocity.x;
  const vy = localVelocity.y;
  const r = angularVelocity;

  const vx_safe =
    Math.abs(vx) < TIRE_CONSTANTS.LOW_SPEED_SAFE_VALUE
      ? TIRE_CONSTANTS.LOW_SPEED_SAFE_VALUE
      : Math.abs(vx);

  const vy_f = vy + config.cgToFront * r;
  const vy_r = vy - config.cgToRear * r;

  const alpha_f = Math.atan2(vy_f, vx_safe) - steerAngle * Math.sign(vx);
  const alpha_r = Math.atan2(vy_r, vx_safe);

  let brakeScale = 1.0;
  if (stoppingState === StoppingState.STOPPING) {
    brakeScale = Math.min(1.0, Math.abs(vx) * TIRE_CONSTANTS.STOPPING_BRAKE_SCALE_FACTOR);
  }

  const Fx_brake_f = ((-Math.sign(vx) * inputs.brakeTorqueFront) / config.wheelRadius) * brakeScale;
  const Fx_brake_r = ((-Math.sign(vx) * inputs.brakeTorqueRear) / config.wheelRadius) * brakeScale;
  const Fx_drive_f = inputs.driveForce;

  const mu = config.tireFriction;

  const kappa_f = (config.tireStiffnessFront * alpha_f) / (mu * loads.Fz_f);
  const kappa_r = (config.tireStiffnessRear * alpha_r) / (mu * loads.Fz_r);

  const Fy_f_raw = -softSaturation(kappa_f, 2.0) * (mu * loads.Fz_f);
  const Fy_r_raw = -softSaturation(kappa_r, 2.0) * (mu * loads.Fz_r);

  const front = limitVector(Fx_drive_f + Fx_brake_f, Fy_f_raw, loads.Fz_f * mu);
  const rear = limitVector(Fx_brake_r, Fy_r_raw, loads.Fz_r * mu);

  return { Fx_f: front.x, Fy_f: front.y, Fx_r: rear.x, Fy_r: rear.y };
};
