import { CAR_PRESETS } from '../../config/cars';
import { ScenarioContext } from '../context';
import { ITestContext, TestDefinition } from '../types';

export const C1_START_SUCCESS_SCENARIO: TestDefinition = {
  id: 'SCN-C1-START-SUCCESS-01',
  category: 'SCENARIO',
  name: 'test.scn_c1_start_success.name',
  description: 'test.scn_c1_start_success.desc',
  steps: [
    'test.scn_c1_start_success.s1',
    'test.scn_c1_start_success.s2',
    'test.scn_c1_start_success.s3',
  ],
  run: (ctxRaw: ITestContext) => {
    const ctx = ctxRaw as ScenarioContext;
    ctx.config = CAR_PRESETS.C1_TRAINER;

    ctx.state.engineOn = false;
    ctx.state.stalled = false;
    ctx.state.starterActive = false;
    ctx.state.gear = 0;
    ctx.state.rpm = 0;

    ctx.action('Holding starter in neutral...');
    ctx.state.starterActive = true;

    let ignitedFrame = -1;
    for (let i = 0; i < 90; i++) {
      ctx.simulate(1, {});
      if (ctx.state.engineOn) {
        ignitedFrame = i;
        break;
      }
    }

    ctx.log(`Ignited at frame: ${ignitedFrame}, RPM: ${ctx.state.rpm.toFixed(0)}`);
    ctx.assert(ctx.state.engineOn, 'Engine eventually starts', undefined, {
      key: 'assert.c1.engine_on',
    });

    ctx.state.starterActive = false;
    ctx.simulate(60, {});

    const target = ctx.config.engine.idleRPM;
    ctx.log(`Final RPM: ${ctx.state.rpm.toFixed(0)} (Target: ${target})`);
    ctx.assert(Math.abs(ctx.state.rpm - target) < 100, 'RPM settles near idle', undefined, {
      key: 'assert.scn.rpm_stable',
    });
  },
};

export const C1_START_FAIL_SCENARIO: TestDefinition = {
  id: 'SCN-C1-START-FAIL-01',
  category: 'SCENARIO',
  name: 'test.scn_c1_start_fail.name',
  description: 'test.scn_c1_start_fail.desc',
  steps: [
    'test.scn_c1_start_fail.s1',
    'test.scn_c1_start_fail.s2',
    'test.scn_c1_start_fail.s3',
    'test.scn_c1_start_fail.s4',
  ],
  run: (ctxRaw: ITestContext) => {
    const ctx = ctxRaw as ScenarioContext;
    ctx.config = CAR_PRESETS.C1_TRAINER;

    ctx.state.engineOn = false;
    ctx.state.stalled = false;
    ctx.state.starterActive = false;
    ctx.state.gear = 1;
    ctx.state.clutchPosition = 0;
    ctx.state.isClutchLocked = true;
    ctx.state.localVelocity.x = 0;

    ctx.action('Cranking engine in 1st gear...', { key: 'action.launching' });
    ctx.state.starterActive = true;

    ctx.simulate(60, {});

    const rpm = ctx.state.rpm;
    const v = ctx.state.localVelocity.x;

    ctx.log(`Cranking RPM: ${rpm.toFixed(0)}, Speed: ${v.toFixed(3)} m/s`, undefined, {
      key: 'log.scn.velocity',
      params: { v: v.toFixed(3), rpm: rpm.toFixed(0) },
    });

    const ignitionThreshold = ctx.config.engine.starter!.ignitionRPM;
    ctx.assert(rpm < ignitionThreshold, 'RPM did not reach ignition threshold', undefined, {
      key: 'assert.c1.engine_off',
    });
    ctx.assert(!ctx.state.engineOn, 'Engine did not start', undefined, {
      key: 'assert.c1.engine_off',
    });
    ctx.assert(v > 0.05, 'Car moved slightly (Lurch)', undefined, { key: 'assert.scn.moving_fwd' });
  },
};
