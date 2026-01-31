import { CAR_PRESETS } from '../../config/cars';
import { ScenarioContext } from '../context';
import { ITestContext, TestDefinition } from '../types';

export const C1_STALL_SCENARIO: TestDefinition = {
  id: 'SCN-C1-STALL-01',
  category: 'SCENARIO',
  name: 'test.scn_c1_stall.name',
  description: 'test.scn_c1_stall.desc',
  steps: ['test.scn_c1_stall.s1', 'test.scn_c1_stall.s2', 'test.scn_c1_stall.s3'],
  run: (ctxRaw: ITestContext) => {
    const ctx = ctxRaw as ScenarioContext;
    ctx.config = CAR_PRESETS.C1_TRAINER;

    ctx.state.engineOn = true;
    ctx.state.rpm = 800;
    ctx.state.gear = 1;
    ctx.state.localVelocity.x = 2.0;
    ctx.state.clutchPosition = 0.0;
    ctx.state.isClutchLocked = true;

    ctx.action('Slamming brakes without clutch...', { key: 'action.brake_stall' });

    for (let i = 0; i < 60; i++) {
      ctx.simulate(1, { brake: true, clutch: false });
      if (ctx.state.stalled) break;
    }

    ctx.log(`Final RPM: ${ctx.state.rpm.toFixed(0)}, Stalled: ${ctx.state.stalled}`, undefined, {
      key: 'log.c1.stall_status',
      params: { rpm: ctx.state.rpm.toFixed(0), stalled: ctx.state.stalled.toString() },
    });

    ctx.assert(ctx.state.stalled, 'Engine stalled as expected', undefined, {
      key: 'assert.c1.stalled',
    });
    ctx.assert(ctx.state.rpm < 300, 'RPM dropped to zero', undefined, {
      key: 'assert.c1.rpm_zero',
    });
    ctx.assert(!ctx.state.engineOn, 'Engine state is OFF', undefined, {
      key: 'assert.c1.engine_off',
    });
  },
};

export const C1_STALL_ROLL_SCENARIO: TestDefinition = {
  id: 'SCN-C1-STALL-ROLL-01',
  category: 'SCENARIO',
  name: 'test.scn_c1_stall_roll.name',
  description: 'test.scn_c1_stall_roll.desc',
  steps: [
    'test.scn_c1_stall_roll.s1',
    'test.scn_c1_stall_roll.s2',
    'test.scn_c1_stall_roll.s3',
    'test.scn_c1_stall_roll.s4',
  ],
  run: (ctxRaw: ITestContext) => {
    const ctx = ctxRaw as ScenarioContext;
    ctx.config = CAR_PRESETS.C1_TRAINER;

    ctx.state.engineOn = true;
    ctx.state.rpm = 1000;
    ctx.state.gear = 1;
    ctx.state.localVelocity.x = 2.0;
    ctx.state.clutchPosition = 0;
    ctx.state.isClutchLocked = true;

    ctx.action('Braking to stall...', { key: 'action.brake_stall' });

    for (let i = 0; i < 120; i++) {
      ctx.simulate(1, { brake: true });
      if (ctx.state.stalled && ctx.state.localVelocity.x < 0.1) break;
    }

    ctx.assert(ctx.state.stalled, 'Car stalled', undefined, { key: 'assert.c1.stalled' });

    ctx.action('Releasing brake, checking for ghost force...');
    ctx.simulate(300, { brake: false, throttle: false, clutch: false });

    const v = ctx.state.localVelocity.x;
    const rpm = ctx.state.rpm;

    ctx.log(`Final V: ${v.toFixed(3)}, RPM: ${rpm.toFixed(1)}`, undefined, {
      key: 'log.scn.velocity',
      params: { v: v.toFixed(3), rpm: rpm.toFixed(1) },
    });

    ctx.assert(Math.abs(v) < 0.1, 'Car remains stationary after stall', undefined, {
      key: 'assert.scn.stationary',
    });
    ctx.assert(Math.abs(rpm) < 10, 'Engine remains stopped', undefined, {
      key: 'assert.c1.rpm_zero',
    });
  },
};
