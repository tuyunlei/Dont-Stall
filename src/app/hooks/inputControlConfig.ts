import { ControlAction } from '../../config/controls';
import { InputState } from '../../physics/types';

type BooleanInputKey =
  | 'throttle'
  | 'brake'
  | 'left'
  | 'right'
  | 'clutch'
  | 'handbrake'
  | 'throttleInc'
  | 'throttleDec'
  | 'brakeInc'
  | 'brakeDec'
  | 'clutchInc'
  | 'clutchDec'
  | 'steerLeftInc'
  | 'steerRightInc';

export interface TriggerState {
  toggleEngine: boolean;
  shiftUp: boolean;
  shiftDown: boolean;
  reset: boolean;
  toggleHandbrake: boolean;
  setVirtualThrottleFull: boolean;
  setVirtualThrottleZero: boolean;
  setVirtualBrakeFull: boolean;
  setVirtualBrakeZero: boolean;
  setVirtualClutchFull: boolean;
  setVirtualClutchZero: boolean;
  setVirtualSteeringLeftFull: boolean;
  setVirtualSteeringRightFull: boolean;
}

export const INITIAL_TRIGGER_STATE: TriggerState = {
  toggleEngine: false,
  shiftUp: false,
  shiftDown: false,
  reset: false,
  toggleHandbrake: false,
  setVirtualThrottleFull: false,
  setVirtualThrottleZero: false,
  setVirtualBrakeFull: false,
  setVirtualBrakeZero: false,
  setVirtualClutchFull: false,
  setVirtualClutchZero: false,
  setVirtualSteeringLeftFull: false,
  setVirtualSteeringRightFull: false,
};

export const INITIAL_INPUT_STATE: InputState = {
  throttle: false,
  brake: false,
  left: false,
  right: false,
  clutch: false,
  handbrake: false,
  throttleInc: false,
  throttleDec: false,
  brakeInc: false,
  brakeDec: false,
  clutchInc: false,
  clutchDec: false,
  steerLeftInc: false,
  steerRightInc: false,
};

type ActionConfig =
  | { type: 'digital'; inputKey: BooleanInputKey }
  | { type: 'digitalWithTrigger'; inputKey: BooleanInputKey; triggerKey: keyof TriggerState }
  | { type: 'trigger'; triggerKey: keyof TriggerState }
  | { type: 'incremental'; inputKey: BooleanInputKey; doubleTapTrigger: keyof TriggerState };

export const ACTION_CONFIG: Record<ControlAction, ActionConfig> = {
  [ControlAction.THROTTLE]: { type: 'digital', inputKey: 'throttle' },
  [ControlAction.BRAKE]: { type: 'digital', inputKey: 'brake' },
  [ControlAction.LEFT]: { type: 'digital', inputKey: 'left' },
  [ControlAction.RIGHT]: { type: 'digital', inputKey: 'right' },
  [ControlAction.CLUTCH]: { type: 'digital', inputKey: 'clutch' },
  [ControlAction.HANDBRAKE]: {
    type: 'digitalWithTrigger',
    inputKey: 'handbrake',
    triggerKey: 'toggleHandbrake',
  },

  [ControlAction.START_ENGINE]: { type: 'trigger', triggerKey: 'toggleEngine' },
  [ControlAction.SHIFT_UP]: { type: 'trigger', triggerKey: 'shiftUp' },
  [ControlAction.SHIFT_DOWN]: { type: 'trigger', triggerKey: 'shiftDown' },
  [ControlAction.RESET]: { type: 'trigger', triggerKey: 'reset' },

  [ControlAction.THROTTLE_INC]: {
    type: 'incremental',
    inputKey: 'throttleInc',
    doubleTapTrigger: 'setVirtualThrottleFull',
  },
  [ControlAction.THROTTLE_DEC]: {
    type: 'incremental',
    inputKey: 'throttleDec',
    doubleTapTrigger: 'setVirtualThrottleZero',
  },
  [ControlAction.BRAKE_INC]: {
    type: 'incremental',
    inputKey: 'brakeInc',
    doubleTapTrigger: 'setVirtualBrakeFull',
  },
  [ControlAction.BRAKE_DEC]: {
    type: 'incremental',
    inputKey: 'brakeDec',
    doubleTapTrigger: 'setVirtualBrakeZero',
  },
  [ControlAction.CLUTCH_INC]: {
    type: 'incremental',
    inputKey: 'clutchInc',
    doubleTapTrigger: 'setVirtualClutchFull',
  },
  [ControlAction.CLUTCH_DEC]: {
    type: 'incremental',
    inputKey: 'clutchDec',
    doubleTapTrigger: 'setVirtualClutchZero',
  },
  [ControlAction.STEER_LEFT_INC]: {
    type: 'incremental',
    inputKey: 'steerLeftInc',
    doubleTapTrigger: 'setVirtualSteeringLeftFull',
  },
  [ControlAction.STEER_RIGHT_INC]: {
    type: 'incremental',
    inputKey: 'steerRightInc',
    doubleTapTrigger: 'setVirtualSteeringRightFull',
  },
};

type BooleanInputs = Pick<InputState, BooleanInputKey>;

export const applyAction = (
  config: ActionConfig,
  isDown: boolean,
  isDoubleTap: boolean,
  inputs: BooleanInputs,
  triggers: TriggerState
): void => {
  switch (config.type) {
    case 'digital':
      inputs[config.inputKey] = isDown;
      break;
    case 'digitalWithTrigger':
      inputs[config.inputKey] = isDown;
      if (isDown) triggers[config.triggerKey] = true;
      break;
    case 'trigger':
      if (isDown) triggers[config.triggerKey] = true;
      break;
    case 'incremental':
      inputs[config.inputKey] = isDown;
      if (isDoubleTap) triggers[config.doubleTapTrigger] = true;
      break;
  }
};
