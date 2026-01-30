import { useEffect, useState, useMemo, useCallback } from 'react';

import { runAllTests, TestResult } from '../../../tests/physicsTests';

interface GroupedResults {
  [category: string]: TestResult[];
}

export const useTestsManagement = () => {
  const [results, setResults] = useState<TestResult[]>([]);
  const [isRunning, setIsRunning] = useState(false);
  const [selectedTestId, setSelectedTestId] = useState<string | null>(null);

  const runTests = useCallback(async () => {
    setIsRunning(true);
    setResults([]);
    setSelectedTestId(null);
    const data = await runAllTests();
    setResults(data);
    setIsRunning(false);

    const firstFail = data.find((r) => !r.passed);
    if (firstFail) setSelectedTestId(firstFail.id);
    else if (data.length > 0) setSelectedTestId(data[0].id);
  }, []);

  useEffect(() => {
    const initTests = async () => {
      setIsRunning(true);
      setResults([]);
      setSelectedTestId(null);
      const data = await runAllTests();
      setResults(data);
      setIsRunning(false);

      const firstFail = data.find((r) => !r.passed);
      if (firstFail) setSelectedTestId(firstFail.id);
      else if (data.length > 0) setSelectedTestId(data[0].id);
    };
    initTests();
  }, []);

  const groupedResults = useMemo<GroupedResults>(() => {
    const groups: GroupedResults = { UNIT: [], SCENARIO: [] };
    results.forEach((test) => {
      if (groups[test.category]) groups[test.category].push(test);
      else groups[test.category] = [test];
    });
    return groups;
  }, [results]);

  const selectedTest = results.find((r) => r.id === selectedTestId);
  const passCount = results.filter((r) => r.passed).length;
  const failCount = results.filter((r) => !r.passed).length;

  const exportAllFailures = useCallback(() => {
    const failures = results.filter((r) => !r.passed);
    if (failures.length === 0) {
      alert('No failures to export!');
      return;
    }
    console.group('BULK TEST EXPORT');
    failures.forEach((f) => {
      const logText = f.logs
        .map(
          (l) =>
            `[${l.frame}] ${l.type.toUpperCase()}: ${l.message} ${l.data ? JSON.stringify(l.data) : ''}`
        )
        .join('\n');
      console.error(`[${f.id}] ${f.name}\nError: ${f.error}\nLogs:\n${logText}`);
    });
    console.groupEnd();
    alert(`Exported ${failures.length} failures to Console.`);
  }, [results]);

  return {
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
  };
};
