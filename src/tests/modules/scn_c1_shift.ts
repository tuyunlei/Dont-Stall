import { CAR_PRESETS } from '../../config/cars';
import { ScenarioContext } from '../context';
import { ITestContext, TestDefinition } from '../types';

export const C1_IDLE_UPSHIFT_SCENARIO: TestDefinition = {
  id: 'SCN-C1-IDLE-UPSHIFT-01',
  category: 'SCENARIO',
  name: 'test.scn_c1_idle_upshift.name',
  description: 'test.scn_c1_idle_upshift.desc',
  steps: [
    'test.scn_c1_idle_upshift.s1',
    'test.scn_c1_idle_upshift.s2',
    'test.scn_c1_idle_upshift.s3',
    'test.scn_c1_idle_upshift.s4',
  ],
  run: (ctxRaw: ITestContext) => {
    const ctx = ctxRaw as ScenarioContext;
    ctx.config = CAR_PRESETS.C1_TRAINER;

    ctx.state.engineOn = true;
    ctx.state.gear = 2;
    ctx.state.localVelocity.x = 4.0;
    ctx.state.clutchPosition = 0;
    ctx.state.isClutchLocked = true;
    ctx.state.throttleInput = 0;

    ctx.simulate(30, {});
    ctx.assert(!ctx.state.stalled, '2nd gear idle is sustainable', undefined, {
      key: 'assert.scn.no_stall',
    });

    ctx.action('Shifting up to 4th without throttle...');
    ctx.state.gear = 3;
    ctx.simulate(10, {});
    ctx.state.gear = 4;

    for (let i = 0; i < 120; i++) {
      ctx.simulate(1, {});
      if (ctx.state.stalled) break;
    }

    ctx.log(
      `Final State - Stalled: ${ctx.state.stalled}, RPM: ${ctx.state.rpm.toFixed(0)}`,
      undefined,
      {
        key: 'log.c1.stall_status',
        params: { rpm: ctx.state.rpm.toFixed(0), stalled: ctx.state.stalled.toString() },
      }
    );

    ctx.assert(ctx.state.stalled, 'Engine stalled in high gear', undefined, {
      key: 'assert.c1.stalled',
    });
  },
};

export const C1_REVERSE_BLOCK_SCENARIO: TestDefinition = {
  id: 'SCN-C1-REVERSE-BLOCK-01',
  category: 'SCENARIO',
  name: 'test.scn_c1_reverse_block.name',
  description: 'test.scn_c1_reverse_block.desc',
  steps: [
    'test.scn_c1_reverse_block.s1',
    'test.scn_c1_reverse_block.s2',
    'test.scn_c1_reverse_block.s3',
  ],
  run: (ctxRaw: ITestContext) => {
    const ctx = ctxRaw as ScenarioContext;
    ctx.config = CAR_PRESETS.C1_TRAINER;

    ctx.state.engineOn = true;
    ctx.state.gear = 2;
    ctx.state.localVelocity.x = 10.0;
    ctx.state.clutchPosition = 1.0;

    ctx.action('Forcing Reverse at 2 m/s...');
    ctx.state.localVelocity.x = 2.0;
    ctx.state.gear = -1;
    ctx.state.clutchPosition = 0;
    ctx.state.isClutchLocked = true;

    ctx.simulate(10, {});

    ctx.log(`Stalled: ${ctx.state.stalled}, RPM: ${ctx.state.rpm.toFixed(0)}`, undefined, {
      key: 'log.c1.stall_status',
      params: { rpm: ctx.state.rpm.toFixed(0), stalled: ctx.state.stalled.toString() },
    });

    ctx.assert(ctx.state.stalled, 'Low speed reverse shock caused stall', undefined, {
      key: 'assert.c1.stalled',
    });
  },
};
