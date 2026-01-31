import { ChassisConfig, FeelConfig } from '../../config/types';
import { STOPPING_CONSTANTS } from '../constants';
import { StoppingState } from '../types';

interface StoppingStateResult {
  stoppingState: StoppingState;
  stopTimer: number;
}

export const updateStoppingState = (
  currentState: StoppingState,
  currentTimer: number,
  velocity: number,
  totalBrakeTorque: number,
  netPropulsionForce: number,
  config: ChassisConfig,
  feel: FeelConfig,
  dt: number
): StoppingStateResult => {
  const absVx = Math.abs(velocity);
  const isBraking = totalBrakeTorque > STOPPING_CONSTANTS.MIN_BRAKE_TORQUE_THRESHOLD;

  const maxBrakeForce = totalBrakeTorque / config.wheelRadius;
  const holdCondition = maxBrakeForce > Math.abs(netPropulsionForce);

  let nextState = currentState;
  let nextTimer = currentTimer;

  switch (currentState) {
    case StoppingState.MOVING:
      if (absVx < feel.vStopThreshold && isBraking) {
        nextState = StoppingState.STOPPING;
        nextTimer = 0;
      }
      break;

    case StoppingState.STOPPING:
      nextTimer += dt;
      if (absVx < feel.vStopThreshold / 2 && nextTimer > feel.minStopTime) {
        nextState = StoppingState.STOPPED;
      } else if (absVx > feel.vStopThreshold * 1.5 || !isBraking) {
        nextState = StoppingState.MOVING;
      }
      break;

    case StoppingState.STOPPED:
      if (!holdCondition) {
        nextState = StoppingState.MOVING;
      }
      break;
  }

  return { stoppingState: nextState, stopTimer: nextTimer };
};
