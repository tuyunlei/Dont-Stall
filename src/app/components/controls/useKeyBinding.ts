import { useState, useEffect } from 'react';

import { ControlAction, KeyMapping } from '../../../config/controls';
import { getEventKeyString, isModifierKey } from '../../../utils/keyboard';

interface UseKeyBindingOptions {
  currentMapping: KeyMapping;
  updateBinding: (action: ControlAction, keys: string[]) => void;
}

export const useKeyBinding = ({ currentMapping, updateBinding }: UseKeyBindingOptions) => {
  const [listeningAction, setListeningAction] = useState<ControlAction | null>(null);

  useEffect(() => {
    if (!listeningAction) return;

    const bindKey = (keyString: string) => {
      const currentKeys = currentMapping[listeningAction];
      if (!currentKeys.includes(keyString)) {
        updateBinding(listeningAction, [...currentKeys, keyString]);
      }
      setListeningAction(null);
    };

    const handleKeyDown = (e: KeyboardEvent) => {
      e.preventDefault();
      e.stopPropagation();
      if (e.code === 'Escape') {
        setListeningAction(null);
        return;
      }
      if (!isModifierKey(e.code)) bindKey(getEventKeyString(e));
    };

    const handleKeyUp = (e: KeyboardEvent) => {
      e.preventDefault();
      e.stopPropagation();
      if (isModifierKey(e.code)) bindKey(getEventKeyString(e));
    };

    window.addEventListener('keydown', handleKeyDown);
    window.addEventListener('keyup', handleKeyUp);
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      window.removeEventListener('keyup', handleKeyUp);
    };
  }, [listeningAction, currentMapping, updateBinding]);

  const handleRemoveKey = (action: ControlAction, keyToRemove: string) => {
    updateBinding(
      action,
      currentMapping[action].filter((k) => k !== keyToRemove)
    );
  };

  return { listeningAction, setListeningAction, handleRemoveKey };
};
