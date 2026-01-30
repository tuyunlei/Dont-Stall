import React, { useEffect, useRef } from 'react';

import { TestResult } from '../../../tests/physicsTests';
import { useLanguage } from '../../contexts/LanguageContext';

import { TestDetailHeader } from './TestDetailHeader';
import { TestLogEntry } from './TestLogEntry';

interface TestDetailsPanelProps {
  selectedTest: TestResult | undefined;
}

export const TestDetailsPanel: React.FC<TestDetailsPanelProps> = ({ selectedTest }) => {
  const { t } = useLanguage();
  const logsEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (logsEndRef.current) {
      logsEndRef.current.scrollIntoView({ behavior: 'smooth' });
    }
  }, [selectedTest?.id]);

  if (!selectedTest) {
    return (
      <div className="flex-1 flex flex-col items-center justify-center text-slate-400 dark:text-slate-600">
        <svg
          className="w-16 h-16 mb-4 opacity-20"
          fill="none"
          viewBox="0 0 24 24"
          stroke="currentColor"
        >
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth={2}
            d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"
          />
        </svg>
        <p>{t('tests.select')}</p>
      </div>
    );
  }

  return (
    <>
      <TestDetailHeader test={selectedTest} />
      <div className="flex-1 overflow-y-auto p-4 space-y-1 font-mono text-sm scrollbar-thin">
        {selectedTest.logs.map((log, idx) => (
          <TestLogEntry key={idx} log={log} />
        ))}
        <div ref={logsEndRef} />
      </div>
    </>
  );
};
