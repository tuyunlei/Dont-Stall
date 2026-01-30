import React from 'react';

import { useLanguage } from '../../contexts/LanguageContext';

interface PresetSaveFormProps {
  value: string;
  onChange: (value: string) => void;
  onSave: () => void;
  onCancel: () => void;
}

export const PresetSaveForm: React.FC<PresetSaveFormProps> = ({
  value,
  onChange,
  onSave,
  onCancel,
}) => {
  const { t } = useLanguage();

  return (
    <div className="mb-4 p-3 bg-blue-50 dark:bg-blue-900/10 border border-blue-200 dark:border-blue-800/50 rounded-lg animate-fade-in">
      <input
        type="text"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={t('controls.preset.name_placeholder')}
        className="w-full text-sm bg-white dark:bg-slate-900 border border-blue-300 dark:border-blue-700 rounded px-2 py-1.5 outline-none focus:ring-2 focus:ring-blue-500 mb-2 text-slate-800 dark:text-slate-200"
        autoFocus
        onKeyDown={(e) => e.key === 'Enter' && onSave()}
      />
      <div className="flex gap-2">
        <button
          onClick={onSave}
          className="flex-1 py-1 bg-blue-600 text-white rounded text-xs font-bold hover:bg-blue-500"
        >
          {t('controls.preset.save_confirm')}
        </button>
        <button
          onClick={onCancel}
          className="px-3 py-1 bg-slate-200 dark:bg-slate-700 text-slate-600 dark:text-slate-300 rounded text-xs font-bold hover:bg-slate-300"
        >
          {t('controls.preset.cancel')}
        </button>
      </div>
    </div>
  );
};
