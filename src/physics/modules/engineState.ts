import { CarConfig } from '../../config/types';
import { ENGINE_CONSTANTS } from '../constants';

interface EngineStateInput {
  currentEngineOn: boolean;
  currentStalled: boolean;
  currentStarterActive: boolean;
  nextRPM: number;
  isLocked: boolean;
  gear: number;
  throttleInput: number;
  localVelocityX: number;
}

interface EngineStateOutput {
  engineOn: boolean;
  stalled: boolean;
  starterActive: boolean;
}

const checkIgnition = (input: EngineStateInput, config: CarConfig): EngineStateOutput | null => {
  if (input.currentStarterActive && !input.currentEngineOn) {
    const ignitionThreshold =
      config.engine.starter?.ignitionRPM || ENGINE_CONSTANTS.STALL_RPM_THRESHOLD;
    if (input.nextRPM > ignitionThreshold) {
      return { engineOn: true, stalled: false, starterActive: false };
    }
  }
  return null;
};

const checkStandardStall = (input: EngineStateInput): boolean => {
  return (
    input.currentEngineOn &&
    !input.currentStalled &&
    input.nextRPM < ENGINE_CONSTANTS.STALL_RPM_THRESHOLD &&
    input.isLocked
  );
};

const checkHighGearIdleStall = (
  input: EngineStateInput,
  config: CarConfig,
  isC1: boolean
): boolean => {
  if (!isC1 || !input.currentEngineOn || !input.isLocked) return false;
  if (Math.abs(input.gear) < ENGINE_CONSTANTS.HIGH_GEAR_THRESHOLD) return false;
  if (input.throttleInput >= 0.05) return false;

  const idleThreshold = config.engine.idleRPM * ENGINE_CONSTANTS.HIGH_GEAR_IDLE_STALL_RATIO;
  return input.nextRPM < idleThreshold;
};

const checkReverseShockStall = (input: EngineStateInput, isC1: boolean): boolean => {
  if (!isC1 || !input.currentEngineOn || !input.isLocked) return false;

  const speedDir = Math.sign(input.localVelocityX);
  const gearDir = Math.sign(input.gear);

  return (
    gearDir !== 0 &&
    speedDir !== 0 &&
    gearDir !== speedDir &&
    Math.abs(input.localVelocityX) > ENGINE_CONSTANTS.REVERSE_SHOCK_MIN_SPEED
  );
};

export const updateEngineState = (
  input: EngineStateInput,
  config: CarConfig
): EngineStateOutput => {
  const isC1 = config.drivetrainMode === 'C1_TRAINER';

  // 1. Ignition Check
  const ignitionResult = checkIgnition(input, config);
  if (ignitionResult) return ignitionResult;

  let nextEngineOn = input.currentEngineOn;
  let nextStalled = input.currentStalled;
  const nextStarterActive = input.currentStarterActive;

  // 2. Standard Stall Logic
  if (checkStandardStall(input)) {
    nextStalled = true;
    nextEngineOn = false;
  }

  // 3. C1 Special: High Gear Idle Stall Logic
  if (nextEngineOn && checkHighGearIdleStall(input, config, isC1)) {
    nextStalled = true;
    nextEngineOn = false;
  }

  // 4. C1 Special: Reverse Shock Logic
  if (nextEngineOn && checkReverseShockStall(input, isC1)) {
    nextStalled = true;
    nextEngineOn = false;
  }

  return { engineOn: nextEngineOn, stalled: nextStalled, starterActive: nextStarterActive };
};
