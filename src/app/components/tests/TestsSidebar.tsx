import React from 'react';

import { TestResult } from '../../../tests/physicsTests';
import { useLanguage } from '../../contexts/LanguageContext';

interface TestsSidebarProps {
  groupedResults: Record<string, TestResult[]>;
  selectedTestId: string | null;
  onSelectTest: (id: string) => void;
}

export const TestsSidebar: React.FC<TestsSidebarProps> = ({
  groupedResults,
  selectedTestId,
  onSelectTest,
}) => {
  const { t } = useLanguage();

  return (
    <div className="w-80 border-r border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/30 flex flex-col overflow-y-auto">
      {Object.entries(groupedResults).map(([category, groupTests]) => (
        <div key={category}>
          <div className="sticky top-0 z-10 bg-slate-100/90 dark:bg-slate-900/90 backdrop-blur border-y border-slate-200 dark:border-slate-700/80 px-4 py-2 text-[10px] font-bold text-slate-500 dark:text-slate-400 uppercase tracking-widest">
            {category} TESTS
          </div>
          {groupTests.map((test) => (
            <button
              key={test.id}
              onClick={() => onSelectTest(test.id)}
              className={`w-full p-3 text-left border-b border-slate-200 dark:border-slate-700/30 hover:bg-slate-100 dark:hover:bg-slate-700/30 transition-colors flex justify-between items-center group relative ${
                selectedTestId === test.id ? 'bg-indigo-50 dark:bg-indigo-500/10' : ''
              }`}
            >
              {selectedTestId === test.id && (
                <div className="absolute left-0 top-0 bottom-0 w-1 bg-indigo-500"></div>
              )}
              <div className="flex-1 min-w-0 pr-2">
                <div
                  className={`text-xs font-bold font-mono mb-0.5 ${test.passed ? 'text-slate-700 dark:text-slate-300' : 'text-red-600 dark:text-red-300'}`}
                >
                  {test.id}
                </div>
                <div className="text-sm font-medium text-slate-600 dark:text-slate-400 truncate">
                  {t(test.name)}
                </div>
              </div>
              <div
                className={`w-2 h-2 rounded-full flex-shrink-0 ${test.passed ? 'bg-green-500 shadow-[0_0_5px_rgba(34,197,94,0.5)]' : 'bg-red-500 shadow-[0_0_5px_rgba(239,68,68,0.5)]'}`}
              />
            </button>
          ))}
        </div>
      ))}
    </div>
  );
};
