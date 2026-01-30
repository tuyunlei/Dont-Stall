import React from 'react';

import { useLanguage } from '../../contexts/LanguageContext';

interface ToolButtonsProps {
  onOpenControls: () => void;
  onOpenTests: () => void;
}

export const ToolButtons: React.FC<ToolButtonsProps> = ({ onOpenControls, onOpenTests }) => {
  const { t } = useLanguage();

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
      <button
        onClick={onOpenControls}
        className="group text-left p-6 rounded-xl border bg-slate-50 dark:bg-slate-800 border-slate-200 dark:border-slate-700 hover:bg-white dark:hover:bg-slate-750 hover:border-orange-400 dark:hover:border-slate-500 hover:shadow-md transition-all duration-200 relative overflow-hidden"
      >
        <div className="absolute top-0 right-0 p-4 opacity-10 group-hover:opacity-20 transition-opacity">
          <svg className="w-24 h-24" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={1}
              d="M12 6V4m0 2a2 2 0 100 4m0-4a2 2 0 110 4m-6 8a2 2 0 100-4m0 4a2 2 0 110-4m0 4v2m0-6V4m6 6v10m6-2a2 2 0 100-4m0 4a2 2 0 110-4m0 4v2m0-6V4"
            />
          </svg>
        </div>
        <h3 className="text-lg font-bold mb-2 text-slate-800 dark:text-orange-100">
          {t('controls.title')}
        </h3>
        <p className="text-slate-500 dark:text-slate-400 text-sm">{t('controls.desc')}</p>
      </button>

      <button
        onClick={onOpenTests}
        className="group text-left p-6 rounded-xl border bg-slate-50 dark:bg-slate-800 border-slate-200 dark:border-slate-700 hover:bg-white dark:hover:bg-slate-750 hover:border-green-400 dark:hover:border-slate-500 hover:shadow-md transition-all duration-200 relative overflow-hidden"
      >
        <div className="absolute top-0 right-0 p-4 opacity-10 group-hover:opacity-20 transition-opacity">
          <svg className="w-24 h-24" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={1}
              d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z"
            />
          </svg>
        </div>
        <h3 className="text-lg font-bold mb-2 text-slate-800 dark:text-green-100 flex items-center gap-2">
          {t('mode.tests.name')}
          <span className="px-2 py-0.5 bg-green-100 dark:bg-green-900/50 text-green-700 dark:text-green-400 text-xs rounded border border-green-200 dark:border-green-700">
            UNIT TESTS
          </span>
        </h3>
        <p className="text-slate-500 dark:text-slate-400 text-sm">{t('mode.tests.desc')}</p>
      </button>
    </div>
  );
};
