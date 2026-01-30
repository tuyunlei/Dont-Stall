import React from 'react';

import { useLanguage } from '../../contexts/LanguageContext';

import { TelemetryBar } from './TelemetryBar';

interface PedalsPanelProps {
  clutchPosition: number;
  brakeInput: number;
  throttleInput: number;
  isDark: boolean;
}

export const PedalsPanel: React.FC<PedalsPanelProps> = ({
  clutchPosition,
  brakeInput,
  throttleInput,
  isDark,
}) => {
  const { t } = useLanguage();

  return (
    <div className="bg-white/90 dark:bg-slate-900/90 backdrop-blur-md border border-slate-200 dark:border-slate-700/60 rounded-xl p-4 flex gap-3 items-end shadow-xl transition-colors duration-300">
      <TelemetryBar
        value={clutchPosition}
        color="bg-blue-500"
        label={t('dash.clutch')}
        isDark={isDark}
      />
      <TelemetryBar value={brakeInput} color="bg-red-500" label={t('dash.brake')} isDark={isDark} />
      <TelemetryBar
        value={throttleInput}
        color="bg-green-500"
        label={t('dash.throttle')}
        isDark={isDark}
      />
    </div>
  );
};
