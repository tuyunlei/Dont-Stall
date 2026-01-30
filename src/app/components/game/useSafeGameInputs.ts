import { useCallback, MutableRefObject } from 'react';

import { getSafetyInputs } from '../../../game/systems/InputSystem';
import { InputState } from '../../../physics/types';
import { TriggerState } from '../../hooks/inputControlConfig';

const EMPTY_TRIGGERS: TriggerState = {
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

interface UseSafeGameInputsParams {
  activeLesson: boolean;
  lessonStatusRef: MutableRefObject<string>;
  inputsRef: MutableRefObject<InputState>;
  consumeTriggers: () => TriggerState;
}

export const useSafeGameInputs = ({
  activeLesson,
  lessonStatusRef,
  inputsRef,
  consumeTriggers,
}: UseSafeGameInputsParams) => {
  const getInputs = useCallback(() => {
    if (
      activeLesson &&
      (lessonStatusRef.current === 'success' || lessonStatusRef.current === 'failed')
    ) {
      return getSafetyInputs();
    }
    return inputsRef.current;
  }, [activeLesson, inputsRef, lessonStatusRef]);

  const consumeTriggersSafe = useCallback(() => {
    if (
      activeLesson &&
      (lessonStatusRef.current === 'success' || lessonStatusRef.current === 'failed')
    ) {
      consumeTriggers();
      return EMPTY_TRIGGERS;
    }
    return consumeTriggers();
  }, [activeLesson, consumeTriggers, lessonStatusRef]);

  return { getInputs, consumeTriggersSafe };
};
