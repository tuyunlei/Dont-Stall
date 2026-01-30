import { useEffect, useRef } from 'react';

import { ControlAction, KeyMapping } from '../../config/controls';
import { InputState } from '../../physics/types';
import { getEventKeyString } from '../../utils/keyboard';
import { useControls } from '../contexts/ControlsContext';

import {
  ACTION_CONFIG,
  applyAction,
  INITIAL_INPUT_STATE,
  INITIAL_TRIGGER_STATE,
  TriggerState,
} from './inputControlConfig';

const generateKeyMap = (mapping: KeyMapping): Record<string, ControlAction[]> => {
  const map: Record<string, ControlAction[]> = {};
  Object.entries(mapping).forEach(([action, keys]) => {
    keys.forEach((key) => {
      if (!map[key]) map[key] = [];
      map[key].push(action as ControlAction);
    });
  });
  return map;
};

const DOUBLE_TAP_THRESHOLD_MS = 250;

const detectDoubleTap = (
  actions: ControlAction[],
  lastPressTime: Map<ControlAction, number>
): boolean => {
  const now = performance.now();
  let isDoubleTap = false;
  for (const action of actions) {
    const lastTime = lastPressTime.get(action) || 0;
    if (now - lastTime < DOUBLE_TAP_THRESHOLD_MS) isDoubleTap = true;
    lastPressTime.set(action, now);
  }
  return isDoubleTap;
};

export const useInputControl = () => {
  const { currentMapping } = useControls();
  const mappingRef = useRef(currentMapping);
  const keyLookupRef = useRef(generateKeyMap(currentMapping));
  const lastPressTimeRef = useRef<Map<ControlAction, number>>(new Map());
  const inputsRef = useRef<InputState>({ ...INITIAL_INPUT_STATE });
  const triggerRefs = useRef<TriggerState>({ ...INITIAL_TRIGGER_STATE });

  useEffect(() => {
    mappingRef.current = currentMapping;
    keyLookupRef.current = generateKeyMap(currentMapping);
  }, [currentMapping]);

  useEffect(() => {
    const updateInputs = (actions: ControlAction[], isDown: boolean, isDoubleTap: boolean) => {
      actions.forEach((action) => {
        applyAction(
          ACTION_CONFIG[action],
          isDown,
          isDoubleTap,
          inputsRef.current,
          triggerRefs.current
        );
      });
    };

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.repeat) return;
      const comboKey = getEventKeyString(e);
      let actions = keyLookupRef.current[comboKey];
      if (!actions && comboKey !== e.code) actions = keyLookupRef.current[e.code];
      if (!actions) return;
      e.preventDefault();
      updateInputs(actions, true, detectDoubleTap(actions, lastPressTimeRef.current));
    };

    const handleKeyUp = (e: KeyboardEvent) => {
      const comboKey = getEventKeyString(e);
      const comboActions = keyLookupRef.current[comboKey];
      const baseActions = keyLookupRef.current[e.code];
      if (comboActions) updateInputs(comboActions, false, false);
      if (baseActions && baseActions !== comboActions) updateInputs(baseActions, false, false);
    };

    const handleBlur = () => {
      inputsRef.current = { ...INITIAL_INPUT_STATE };
    };

    window.addEventListener('keydown', handleKeyDown);
    window.addEventListener('keyup', handleKeyUp);
    window.addEventListener('blur', handleBlur);
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      window.removeEventListener('keyup', handleKeyUp);
      window.removeEventListener('blur', handleBlur);
    };
  }, []);

  const consumeTriggers = () => {
    const triggers = { ...triggerRefs.current };
    triggerRefs.current = { ...INITIAL_TRIGGER_STATE };
    return triggers;
  };

  return { inputsRef, consumeTriggers };
};
