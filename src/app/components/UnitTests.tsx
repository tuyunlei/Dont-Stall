import React from 'react';

import { TestDetailsPanel } from './tests/TestDetailsPanel';
import { TestsHeader } from './tests/TestsHeader';
import { TestsSidebar } from './tests/TestsSidebar';
import { useTestsManagement } from './tests/useTestsManagement';

interface UnitTestsProps {
  onClose: () => void;
}

export const UnitTests: React.FC<UnitTestsProps> = ({ onClose }) => {
  const {
    results,
    isRunning,
    selectedTestId,
    setSelectedTestId,
    runTests,
    groupedResults,
    selectedTest,
    passCount,
    failCount,
    exportAllFailures,
  } = useTestsManagement();

  return (
    <div className="fixed inset-0 bg-slate-900/50 dark:bg-slate-900/90 backdrop-blur z-50 flex items-center justify-center p-4 md:p-8 font-sans">
      <div className="w-full max-w-7xl h-[90vh] bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl shadow-2xl flex flex-col overflow-hidden transition-colors duration-300">
        <TestsHeader
          isRunning={isRunning}
          passCount={passCount}
          failCount={failCount}
          resultsLength={results.length}
          onRun={runTests}
          onExport={exportAllFailures}
          onClose={onClose}
        />

        <div className="flex flex-1 overflow-hidden">
          <TestsSidebar
            groupedResults={groupedResults}
            selectedTestId={selectedTestId}
            onSelectTest={setSelectedTestId}
          />

          <div className="flex-1 flex flex-col bg-white dark:bg-[#0a0f1e] overflow-hidden">
            <TestDetailsPanel selectedTest={selectedTest} />
          </div>
        </div>
      </div>
    </div>
  );
};
