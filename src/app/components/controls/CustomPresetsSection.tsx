import React from 'react';

import { ControlPreset } from '../../../config/controls';
import { useLanguage } from '../../contexts/LanguageContext';
import { PresetPreview } from '../PresetPreview';

interface CustomPresetsSectionProps {
  presets: ControlPreset[];
  activePresetId: string | null;
  showSaveButton: boolean;
  onShowSaveForm: () => void;
  onApplyPreset: (id: string) => void;
  onDeletePreset: (id: string) => void;
}

export const CustomPresetsSection: React.FC<CustomPresetsSectionProps> = ({
  presets,
  activePresetId,
  showSaveButton,
  onShowSaveForm,
  onApplyPreset,
  onDeletePreset,
}) => {
  const { t } = useLanguage();

  return (
    <>
      <div className="flex justify-between items-center mb-3">
        <h3 className="text-xs font-bold text-slate-400 dark:text-slate-500 uppercase tracking-widest">
          {t('controls.user_presets')}
        </h3>
        {showSaveButton && (
          <button
            onClick={onShowSaveForm}
            className="text-[10px] bg-blue-100 dark:bg-blue-900/50 text-blue-600 dark:text-blue-300 px-2 py-1 rounded font-bold hover:bg-blue-200 dark:hover:bg-blue-900 transition-colors"
          >
            + {t('controls.preset.save')}
          </button>
        )}
      </div>

      <div className="grid grid-cols-1 gap-3">
        {presets.map((preset) => (
          <PresetPreview
            key={preset.id}
            id={preset.id}
            name={preset.name}
            mapping={preset.mapping}
            isActive={activePresetId === preset.id}
            onClick={() => onApplyPreset(preset.id)}
            onDelete={() => onDeletePreset(preset.id)}
          />
        ))}
        {presets.length === 0 && !showSaveButton && (
          <div className="text-center p-6 border-2 border-dashed border-slate-200 dark:border-slate-700/50 rounded-xl text-slate-400 text-sm italic whitespace-pre-line">
            {t('controls.empty_custom')}
          </div>
        )}
      </div>
    </>
  );
};
