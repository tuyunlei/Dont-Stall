import { TestDefinition } from '../types';

import { C1_CREEP_SCENARIO } from './scn_c1_creep';
import { C1_IDLE_UPSHIFT_SCENARIO, C1_REVERSE_BLOCK_SCENARIO } from './scn_c1_shift';
import { C1_STALL_ROLL_SCENARIO, C1_STALL_SCENARIO } from './scn_c1_stall';
import { C1_START_FAIL_SCENARIO, C1_START_SUCCESS_SCENARIO } from './scn_c1_start';

export const C1_SCENARIOS: TestDefinition[] = [
  C1_CREEP_SCENARIO,
  C1_STALL_SCENARIO,
  C1_STALL_ROLL_SCENARIO,
  C1_START_SUCCESS_SCENARIO,
  C1_START_FAIL_SCENARIO,
  C1_IDLE_UPSHIFT_SCENARIO,
  C1_REVERSE_BLOCK_SCENARIO,
];
