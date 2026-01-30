import React from 'react';

import { TestResult } from '../../../tests/physicsTests';
import { useLanguage } from '../../contexts/LanguageContext';

interface TestDetailHeaderProps {
  test: TestResult;
}

export const TestDetailHeader: React.FC<TestDetailHeaderProps> = ({ test }) => {
  const { t } = useLanguage();

  return (
    <div className="p-6 border-b border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900/50">
      <div className="flex justify-between items-start mb-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 dark:text-white mb-2">{t(test.name)}</h1>
          <p className="text-slate-500 dark:text-slate-400">{t(test.description)}</p>
        </div>
        <div className="flex flex-col items-end gap-2">
          <span
            className={`px-3 py-1 rounded text-sm font-bold border ${test.passed ? 'bg-green-100 dark:bg-green-900/20 border-green-200 dark:border-green-800 text-green-700 dark:text-green-400' : 'bg-red-100 dark:bg-red-900/20 border-red-200 dark:border-red-800 text-red-700 dark:text-red-400'}`}
          >
            {test.passed ? t('tests.pass') : t('tests.fail')}
          </span>
        </div>
      </div>

      {!test.passed && (test.error || test.errorL10n) && (
        <div className="mb-6 p-4 bg-red-50 dark:bg-red-950/30 border border-red-200 dark:border-red-900/50 rounded-lg text-red-800 dark:text-red-200 font-mono text-sm">
          <strong className="text-red-600 dark:text-red-500 block mb-1">
            {t('tests.assertion_fail')}
          </strong>
          {test.errorL10n ? t(test.errorL10n.key, test.errorL10n.params) : test.error}
        </div>
      )}

      <div className="flex flex-wrap gap-2">
        {test.steps.map((stepKey, i) => (
          <span
            key={i}
            className="px-2 py-1 bg-slate-100 dark:bg-slate-800 rounded text-[10px] text-slate-500 dark:text-slate-400 border border-slate-200 dark:border-slate-700"
          >
            {i + 1}. {t(stepKey)}
          </span>
        ))}
      </div>
    </div>
  );
};
