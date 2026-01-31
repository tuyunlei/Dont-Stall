import { ChassisConfig, FeelConfig } from '../config/types';
import { clamp, lowpass } from '../utils/math';

import { PHYSICS_CONSTANTS } from './constants';
import { ChassisForces, LoadDistribution } from './modules/chassisTypes';
import { blendKinematics, integrateMotion } from './modules/motionIntegration';
import { updateStoppingState } from './modules/stoppingState';
import { computeTireForces } from './modules/tireForces';
import { EnvironmentConfig, PhysicsState, StoppingState } from './types';

export type { ChassisForces } from './modules/chassisTypes';

const computeLoadDistribution = (
  mass: number,
  ax: number,
  slope: number,
  config: ChassisConfig
): LoadDistribution => {
  const weight = mass * PHYSICS_CONSTANTS.GRAVITY * Math.cos(slope);
  const staticFzFront = (config.cgToRear / config.wheelBase) * weight;
  const staticFzRear = (config.cgToFront / config.wheelBase) * weight;
  const dynamicLoad = (ax * mass * config.cgHeight) / config.wheelBase;

  return {
    Fz_f: clamp(staticFzFront - dynamicLoad, PHYSICS_CONSTANTS.MIN_AXLE_LOAD, weight),
    Fz_r: clamp(staticFzRear + dynamicLoad, PHYSICS_CONSTANTS.MIN_AXLE_LOAD, weight),
    weightLong: -mass * PHYSICS_CONSTANTS.GRAVITY * Math.sin(slope),
  };
};

const createStoppedState = (
  state: PhysicsState,
  stopState: StoppingState,
  stopTimer: number
): Partial<PhysicsState> => ({
  velocity: { x: 0, y: 0 },
  localVelocity: { x: 0, y: 0 },
  heading: state.heading,
  position: state.position,
  angularVelocity: 0,
  speedKmh: 0,
  stoppingState: stopState,
  stopTimer,
  lastAx: 0,
  lastAy: 0,
});

interface MotionOutput {
  vx: number;
  vy: number;
  r: number;
  ax: number;
  ay: number;
}

const buildDynamicState = (
  state: PhysicsState,
  blended: { vx: number; vy: number; r: number },
  motion: MotionOutput,
  stopState: StoppingState,
  stopTimer: number,
  dt: number
): Partial<PhysicsState> => {
  const next_heading = state.heading + blended.r * dt;
  const cosH = Math.cos(next_heading);
  const sinH = Math.sin(next_heading);
  const world_vx = blended.vx * cosH - blended.vy * sinH;
  const world_vy = blended.vx * sinH + blended.vy * cosH;

  return {
    velocity: { x: world_vx, y: world_vy },
    localVelocity: { x: blended.vx, y: blended.vy },
    heading: next_heading,
    angularVelocity: blended.r,
    position: { x: state.position.x + world_vx * dt, y: state.position.y + world_vy * dt },
    speedKmh: blended.vx * 3.6,
    stoppingState: stopState,
    stopTimer,
    lastAx: motion.ax,
    lastAy: motion.ay,
  };
};

export const updateChassisDynamics = (
  state: PhysicsState,
  inputs: ChassisForces,
  config: ChassisConfig,
  feel: FeelConfig,
  environment: EnvironmentConfig,
  dt: number
): Partial<PhysicsState> => {
  const slope = environment.slope || 0;
  const { localVelocity, heading, angularVelocity, steerAngle, lastAx } = state;
  const ax_filtered = lowpass(lastAx || 0, lastAx || 0, 0.1, dt);

  const loads = computeLoadDistribution(config.mass, ax_filtered, slope, config);

  const totalBrakeTorque = inputs.brakeTorqueFront + inputs.brakeTorqueRear;
  const netPropulsion = inputs.driveForce + loads.weightLong;

  const { stoppingState: nextStopState, stopTimer: nextStopTimer } = updateStoppingState(
    state.stoppingState || StoppingState.MOVING,
    state.stopTimer || 0,
    localVelocity.x,
    totalBrakeTorque,
    netPropulsion,
    config,
    feel,
    dt
  );

  if (nextStopState === StoppingState.STOPPED) {
    return createStoppedState(state, nextStopState, nextStopTimer);
  }

  const forces = computeTireForces(
    localVelocity,
    angularVelocity,
    steerAngle,
    loads,
    inputs,
    config,
    nextStopState
  );
  const pose = {
    vx: localVelocity.x,
    vy: localVelocity.y,
    r: angularVelocity,
    heading,
    x: state.position.x,
    y: state.position.y,
  };
  const motion = integrateMotion(
    pose,
    forces,
    loads,
    steerAngle,
    inputs.effectiveLongitudinalMass,
    config,
    dt
  );
  const blended = blendKinematics(
    { vx: motion.vx, vy: motion.vy, r: motion.r },
    steerAngle,
    config,
    feel
  );

  return buildDynamicState(state, blended, motion, nextStopState, nextStopTimer, dt);
};
