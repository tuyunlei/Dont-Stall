import React from 'react';

import { HandbrakeMode } from '../../../config/types';
import { useLanguage } from '../../contexts/LanguageContext';

import { HandbrakeLever } from './HandbrakeLever';
import { SteeringWheelDisplay } from './SteeringWheelDisplay';
import { TelemetryBar } from './TelemetryBar';

interface ControlsPanelProps {
  steeringWheelAngle: number;
  handbrakeInput: number;
  handbrakeMode: HandbrakeMode;
  isDark: boolean;
}

export const ControlsPanel: React.FC<ControlsPanelProps> = ({
  steeringWheelAngle,
  handbrakeInput,
  handbrakeMode,
  isDark,
}) => {
  const { t } = useLanguage();

  return (
    <div className="bg-white/90 dark:bg-slate-900/90 backdrop-blur-md border border-slate-200 dark:border-slate-700/60 rounded-xl p-4 flex gap-4 items-end shadow-xl transition-colors duration-300">
      <SteeringWheelDisplay angle={steeringWheelAngle} isDark={isDark} />
      <div className="w-px bg-slate-300 dark:bg-slate-700 h-20 self-center opacity-50" />
      {handbrakeMode === 'RATCHET' ? (
        <HandbrakeLever value={handbrakeInput} isDark={isDark} />
      ) : (
        <TelemetryBar
          value={handbrakeInput}
          color="bg-orange-500"
          label={t('dash.handbrake')}
          isDark={isDark}
        />
      )}
    </div>
  );
};
