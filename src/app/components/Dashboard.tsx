import React from 'react';

import { CarConfig } from '../../config/types';
import { PhysicsState } from '../../physics/types';
import { DASHBOARD_CONSTANTS } from '../constants';
import { useLanguage } from '../contexts/LanguageContext';
import { useTheme } from '../contexts/ThemeContext';

import { ControlsPanel } from './dashboard/ControlsPanel';
import { Gauge } from './dashboard/Gauge';
import { GearDisplay } from './dashboard/GearDisplay';
import { PedalsPanel } from './dashboard/PedalsPanel';
import { createRpmZones } from './dashboard/rpmZonesConfig';
import { StatusIndicators } from './dashboard/StatusIndicators';

interface DashboardProps {
  state: PhysicsState;
  config: CarConfig;
}

export const Dashboard: React.FC<DashboardProps> = ({ state, config }) => {
  const { t } = useLanguage();
  const { isDark } = useTheme();

  const maxRPM =
    Math.ceil(config.engine.maxRPM / DASHBOARD_CONSTANTS.RPM_GAUGE_ROUND_UNIT) *
    DASHBOARD_CONSTANTS.RPM_GAUGE_ROUND_UNIT;

  const rpmZones = createRpmZones(config, maxRPM);
  const isRedlining = state.rpm > config.engine.redlineRPM;
  const isNearRedline =
    state.rpm > config.engine.redlineRPM - DASHBOARD_CONSTANTS.REDLINE_WARNING_OFFSET;

  return (
    <div className="absolute bottom-6 left-0 right-0 px-6 flex items-end justify-center gap-6 pointer-events-none select-none">
      <PedalsPanel
        clutchPosition={state.clutchPosition}
        brakeInput={state.brakeInput}
        throttleInput={state.throttleInput}
        isDark={isDark}
      />

      <div className="bg-white/90 dark:bg-slate-900/90 backdrop-blur-xl border border-slate-200 dark:border-slate-700/60 rounded-3xl px-6 pb-8 pt-16 flex items-end gap-6 shadow-2xl ring-1 ring-black/5 dark:ring-white/10 transition-colors duration-300 relative">
        <StatusIndicators isEngineOn={state.engineOn} isStalled={state.stalled} />
        <Gauge
          value={state.rpm}
          valueAccessor={(s) => s.rpm}
          max={maxRPM}
          label={t('dash.rpm')}
          unit="x1000"
          zones={rpmZones}
          majorTicksCount={maxRPM / 1000}
          minorTicksPerMajor={4}
          labelDivider={1000}
          isDark={isDark}
        />
        <GearDisplay gear={state.gear} isRedlining={isRedlining} isNearRedline={isNearRedline} />
        <Gauge
          value={state.speedKmh}
          valueAccessor={(s) => s.speedKmh}
          max={220}
          label={t('dash.speed')}
          unit="km/h"
          majorTicksCount={11}
          minorTicksPerMajor={1}
          isDark={isDark}
        />
      </div>

      <ControlsPanel
        steeringWheelAngle={state.steeringWheelAngle}
        handbrakeInput={state.handbrakeInput}
        handbrakeMode={config.controls.handbrakeMode}
        isDark={isDark}
      />
    </div>
  );
};
