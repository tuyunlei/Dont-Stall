import React from 'react';

import { useLanguage } from '../../contexts/LanguageContext';

interface TestsHeaderProps {
  isRunning: boolean;
  passCount: number;
  failCount: number;
  resultsLength: number;
  onRun: () => void;
  onExport: () => void;
  onClose: () => void;
}

export const TestsHeader: React.FC<TestsHeaderProps> = ({
  isRunning,
  passCount,
  failCount,
  resultsLength,
  onRun,
  onExport,
  onClose,
}) => {
  const { t } = useLanguage();

  return (
    <div className="bg-slate-100 dark:bg-slate-800 p-4 border-b border-slate-200 dark:border-slate-700 flex justify-between items-center shrink-0">
      <div className="flex items-center gap-4">
        <h2 className="text-xl font-bold text-slate-800 dark:text-white tracking-wide flex items-center gap-2">
          <span className="w-3 h-3 bg-indigo-500 rounded-full"></span>
          {t('tests.title')}
        </h2>
        {!isRunning && resultsLength > 0 && (
          <div className="flex gap-2 ml-4">
            <span className="px-3 py-1 bg-green-100 dark:bg-green-900/40 border border-green-200 dark:border-green-700/50 rounded text-green-700 dark:text-green-400 text-xs font-bold">
              {t('tests.pass')}: {passCount}
            </span>
            <span
              className={`px-3 py-1 border rounded text-xs font-bold ${failCount > 0 ? 'bg-red-100 dark:bg-red-900/40 border-red-200 dark:border-red-700/50 text-red-700 dark:text-red-400' : 'bg-slate-100 dark:bg-slate-800 border-slate-200 dark:border-slate-700 text-slate-500'}`}
            >
              {t('tests.fail')}: {failCount}
            </span>
          </div>
        )}
      </div>

      <div className="flex gap-3">
        {failCount > 0 && (
          <button
            onClick={onExport}
            className="px-3 py-2 bg-red-100 dark:bg-red-900/30 hover:bg-red-200 dark:hover:bg-red-900/50 border border-red-200 dark:border-red-700 text-red-700 dark:text-red-200 rounded text-xs font-bold transition-colors"
          >
            {t('tests.export')}
          </button>
        )}
        <button
          onClick={onRun}
          disabled={isRunning}
          className="px-4 py-2 bg-indigo-600 hover:bg-indigo-500 disabled:opacity-50 text-white rounded text-sm font-bold transition-colors flex items-center gap-2"
        >
          {isRunning ? <span className="animate-spin">⟳</span> : '⟲'} {t('tests.rerun')}
        </button>
        <button
          onClick={onClose}
          className="px-4 py-2 bg-slate-200 dark:bg-slate-700 hover:bg-slate-300 dark:hover:bg-slate-600 text-slate-700 dark:text-white rounded text-sm transition-colors"
        >
          {t('tests.close')}
        </button>
      </div>
    </div>
  );
};
