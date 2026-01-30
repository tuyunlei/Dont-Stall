import React from 'react';

import { TestLogEntry as TestLogEntryType } from '../../../tests/types';
import { useLanguage } from '../../contexts/LanguageContext';

interface TestLogEntryProps {
  log: TestLogEntryType;
}

export const TestLogEntry: React.FC<TestLogEntryProps> = ({ log }) => {
  const { t } = useLanguage();

  const borderClass =
    log.type === 'fail'
      ? 'border-red-500 bg-red-50 dark:bg-red-900/10'
      : log.type === 'pass'
        ? 'border-green-500'
        : log.type === 'action'
          ? 'border-blue-500 bg-blue-50 dark:bg-blue-900/10'
          : 'border-transparent';

  const textClass =
    log.type === 'fail'
      ? 'text-red-700 dark:text-red-300'
      : log.type === 'action'
        ? 'text-blue-700 dark:text-blue-300 font-bold'
        : log.type === 'pass'
          ? 'text-green-700 dark:text-green-300'
          : 'text-slate-700 dark:text-slate-300';

  return (
    <div
      className={`group flex gap-4 py-1 px-2 rounded hover:bg-slate-100 dark:hover:bg-white/5 border-l-2 ${borderClass}`}
    >
      <span className="text-slate-400 dark:text-slate-600 w-12 text-right select-none text-xs pt-0.5">
        {log.frame}
      </span>
      <div className="flex-1 min-w-0">
        <div className={`break-words ${textClass}`}>
          {log.l10n ? t(log.l10n.key, log.l10n.params) : log.message}
        </div>
        {log.data && (
          <div className="mt-1 text-xs text-slate-500 font-mono bg-slate-100 dark:bg-black/20 p-1 rounded inline-block">
            {Object.entries(log.data)
              .map(([k, v]) => `${k}:${v}`)
              .join(' | ')}
          </div>
        )}
      </div>
    </div>
  );
};
