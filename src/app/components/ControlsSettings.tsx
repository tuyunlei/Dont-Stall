import React, { useState, useEffect } from 'react';

import { ControlAction } from '../../config/controls';
import { getEventKeyString, isModifierKey } from '../../utils/keyboard';
import { useControls } from '../contexts/ControlsContext';
import { useLanguage } from '../contexts/LanguageContext';

import { BindingEditor } from './controls/BindingEditor';
import { ControlsSettingsHeader } from './controls/ControlsSettingsHeader';
import { PresetGallery } from './controls/PresetGallery';

interface ControlsSettingsProps {
  onClose: () => void;
}

export const ControlsSettings: React.FC<ControlsSettingsProps> = ({ onClose }) => {
  const {
    presets,
    activePresetId,
    currentMapping,
    applyPreset,
    updateBinding,
    saveAsPreset,
    deletePreset,
  } = useControls();
  const { t } = useLanguage();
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
      if (!isModifierKey(e.code)) {
        bindKey(getEventKeyString(e));
      }
    };

    const handleKeyUp = (e: KeyboardEvent) => {
      e.preventDefault();
      e.stopPropagation();
      if (isModifierKey(e.code)) {
        bindKey(getEventKeyString(e));
      }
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

  const activePreset = presets.find((p) => p.id === activePresetId);
  const activePresetName = activePreset
    ? activePreset.isCustom
      ? activePreset.name
      : t(activePreset.name)
    : t('controls.preset.custom');

  return (
    <div className="fixed inset-0 bg-slate-900/50 dark:bg-slate-900/90 backdrop-blur z-50 flex items-center justify-center p-4">
      <div className="w-full max-w-5xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-2xl shadow-2xl flex flex-col h-[85vh] overflow-hidden animate-fade-in">
        <ControlsSettingsHeader onClose={onClose} />

        <div className="flex-1 overflow-y-auto scrollbar-thin flex flex-col md:flex-row">
          <PresetGallery
            presets={presets}
            activePresetId={activePresetId}
            onApplyPreset={applyPreset}
            onSavePreset={saveAsPreset}
            onDeletePreset={deletePreset}
          />

          <BindingEditor
            activePresetName={activePresetName}
            isModified={activePresetId === null}
            currentMapping={currentMapping}
            listeningAction={listeningAction}
            onStartListening={setListeningAction}
            onRemoveKey={handleRemoveKey}
          />
        </div>
      </div>
    </div>
  );
};
