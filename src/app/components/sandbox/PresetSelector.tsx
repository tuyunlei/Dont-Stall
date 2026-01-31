import React from 'react';

import { CAR_PRESETS } from '../../../config/cars';
import { CarConfig } from '../../../config/types';
import { useLanguage } from '../../contexts/LanguageContext';

interface PresetSelectorProps {
  onSelect: (config: CarConfig) => void;
}

export const PresetSelector: React.FC<PresetSelectorProps> = ({ onSelect }) => {
  const { t } = useLanguage();

  const handleChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    const presetKey = e.target.value;
    if (CAR_PRESETS[presetKey]) {
      onSelect({ ...CAR_PRESETS[presetKey] });
    }
  };

  return (
    <div className="mb-6">
      <label className="text-xs font-semibold text-blue-500 dark:text-blue-400 uppercase tracking-wider block mb-2">
        {t('sandbox.preset')}
      </label>
      <select
        className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-300 dark:border-slate-600 text-slate-800 dark:text-white text-sm rounded p-2 focus:ring-2 focus:ring-blue-500 outline-none transition-colors"
        onChange={handleChange}
        defaultValue=""
      >
        <option value="" disabled>
          {t('sandbox.preset.select')}
        </option>
        {Object.keys(CAR_PRESETS).map((key) => (
          <option key={key} value={key}>
            {CAR_PRESETS[key].name}
          </option>
        ))}
      </select>
    </div>
  );
};
