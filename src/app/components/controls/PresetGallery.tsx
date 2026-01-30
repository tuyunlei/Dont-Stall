import React, { useState } from 'react';

import { ControlPreset } from '../../../config/controls';
import { useLanguage } from '../../contexts/LanguageContext';
import { PresetPreview } from '../PresetPreview';

import { CustomPresetsSection } from './CustomPresetsSection';
import { PresetSaveForm } from './PresetSaveForm';

interface PresetGalleryProps {
  presets: ControlPreset[];
  activePresetId: string | null;
  onApplyPreset: (id: string) => void;
  onSavePreset: (name: string) => void;
  onDeletePreset: (id: string) => void;
}

export const PresetGallery: React.FC<PresetGalleryProps> = ({
  presets,
  activePresetId,
  onApplyPreset,
  onSavePreset,
  onDeletePreset,
}) => {
  const { t } = useLanguage();
  const [newPresetName, setNewPresetName] = useState('');
  const [showSaveInput, setShowSaveInput] = useState(false);

  const systemPresets = presets.filter((p) => !p.isCustom);
  const customPresets = presets.filter((p) => p.isCustom);

  const handleSavePreset = () => {
    if (newPresetName.trim()) {
      onSavePreset(newPresetName.trim());
      setNewPresetName('');
      setShowSaveInput(false);
    }
  };

  return (
    <div className="w-full md:w-80 border-r border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-850 p-6 flex flex-col gap-6 shrink-0">
      <div>
        <h3 className="text-xs font-bold text-slate-400 dark:text-slate-500 uppercase tracking-widest mb-3">
          {t('controls.system_presets')}
        </h3>
        <div className="grid grid-cols-1 gap-4">
          {systemPresets.map((preset) => (
            <PresetPreview
              key={preset.id}
              id={preset.id}
              name={t(preset.name)}
              mapping={preset.mapping}
              isActive={activePresetId === preset.id}
              onClick={() => onApplyPreset(preset.id)}
            />
          ))}
        </div>
      </div>

      <div className="flex-1">
        {showSaveInput && (
          <PresetSaveForm
            value={newPresetName}
            onChange={setNewPresetName}
            onSave={handleSavePreset}
            onCancel={() => setShowSaveInput(false)}
          />
        )}
        <CustomPresetsSection
          presets={customPresets}
          activePresetId={activePresetId}
          showSaveButton={activePresetId === null && !showSaveInput}
          onShowSaveForm={() => setShowSaveInput(true)}
          onApplyPreset={onApplyPreset}
          onDeletePreset={onDeletePreset}
        />
      </div>
    </div>
  );
};
