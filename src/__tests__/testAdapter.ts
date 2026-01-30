import { describe, test } from 'vitest';

import { DEFAULT_CAR_CONFIG } from '../config/cars';
import { UnitContext, ScenarioContext } from '../tests/context';
import { TestDefinition } from '../tests/types';

/**
 * 将现有测试定义适配到 Vitest 框架
 *
 * 适配器逻辑：
 * - 对于每个 TestDefinition，创建对应的 Vitest test
 * - UnitContext/ScenarioContext 的 assert 在失败时抛出 Error
 * - Vitest 自动捕获错误并标记测试失败
 */
export function adaptTestsToVitest(suiteName: string, tests: TestDefinition[]): void {
  describe(suiteName, () => {
    tests.forEach((testDef) => {
      test(testDef.id, () => {
        const ctx =
          testDef.category === 'SCENARIO'
            ? new ScenarioContext(DEFAULT_CAR_CONFIG, testDef.id)
            : new UnitContext(testDef.id);

        // testDef.run() 在 assert 失败时抛出 Error，Vitest 自动捕获
        testDef.run(ctx);
      });
    });
  });
}
