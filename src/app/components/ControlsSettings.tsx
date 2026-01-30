import React from 'react';

import { useControls } from '../contexts/ControlsContext';
import { useLanguage } from '../contexts/LanguageContext';

import { BindingEditor } from './controls/BindingEditor';
import { ControlsSettingsHeader } from './controls/ControlsSettingsHeader';
import { PresetGallery } from './controls/PresetGallery';
import { useKeyBinding } from './controls/useKeyBinding';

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
  const { listeningAction, setListeningAction, handleRemoveKey } = useKeyBinding({
    currentMapping,
    updateBinding,
  });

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
