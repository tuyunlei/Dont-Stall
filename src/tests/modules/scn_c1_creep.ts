import { CAR_PRESETS } from '../../config/cars';
import { ScenarioContext } from '../context';
import { simulateLaunchSequence } from '../helpers';
import { ITestContext, TestDefinition } from '../types';

export const C1_CREEP_SCENARIO: TestDefinition = {
  id: 'SCN-C1-CREEP-01',
  category: 'SCENARIO',
  name: 'test.scn_c1_creep.name',
  description: 'test.scn_c1_creep.desc',
  steps: ['test.scn_c1_creep.s1', 'test.scn_c1_creep.s2', 'test.scn_c1_creep.s3'],
  run: (ctxRaw: ITestContext) => {
    const ctx = ctxRaw as ScenarioContext;
    ctx.config = CAR_PRESETS.C1_TRAINER;

    ctx.state.engineOn = true;
    ctx.state.rpm = 800;
    ctx.state.gear = 0;
    ctx.state.clutchPosition = 1.0;
    ctx.state.brakeInput = 0;
    ctx.state.throttleInput = 0;

    ctx.action('Shift 1st & Release Clutch (No Throttle)...', { key: 'action.creeping' });

    ctx.state.gear = 1;

    simulateLaunchSequence(ctx, {
      targetThrottle: 0.0,
      clutchReleaseFrames: 60,
      holdFrames: 120,
    });

    const v = ctx.state.localVelocity.x;
    const rpm = ctx.state.rpm;

    ctx.log(`Creep Speed: ${v.toFixed(2)} m/s, RPM: ${rpm.toFixed(0)}`, undefined, {
      key: 'log.scn.velocity',
      params: { v: v.toFixed(2), rpm: rpm.toFixed(0) },
    });

    ctx.assert(v > 0.5, 'Car creeps forward (> 0.5 m/s)', undefined, {
      key: 'assert.c1.creep_speed',
    });
    ctx.assert(v < 3.0, 'Car does not accelerate uncontrollably', undefined, {
      key: 'assert.scn.rpm_healthy',
    });
    ctx.assert(rpm > 600, 'Engine maintains idle under load', undefined, {
      key: 'assert.c1.creep_rpm',
    });
    ctx.assert(!ctx.state.stalled, 'Engine does not stall', undefined, {
      key: 'assert.scn.no_stall',
    });
  },
};
