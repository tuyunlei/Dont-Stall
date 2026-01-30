import React from 'react';

import { useLanguage } from '../../contexts/LanguageContext';

interface GearDisplayProps {
  gear: number;
  isRedlining: boolean;
  isNearRedline: boolean;
}

export const GearDisplay: React.FC<GearDisplayProps> = ({ gear, isRedlining, isNearRedline }) => {
  const { t } = useLanguage();

  const getGearText = () => {
    if (gear === 0) return 'N';
    if (gear === -1) return 'R';
    return gear.toString();
  };

  const getGearTextClass = () => {
    if (gear === 0) return 'text-green-600 dark:text-green-400';
    if (gear < 0) return 'text-red-500';
    if (isNearRedline && gear > 0) return 'text-red-500 drop-shadow-[0_0_10px_rgba(239,68,68,0.8)]';
    return 'text-slate-800 dark:text-white';
  };

  return (
    <div className="flex flex-col items-center justify-end pb-8">
      <div
        className={`
          w-16 h-16 rounded-lg border-2 flex items-center justify-center mb-2 shadow-inner transition-colors
          ${isRedlining ? 'bg-red-900/40 border-red-500 animate-pulse' : 'bg-slate-100 dark:bg-slate-800'}
          ${gear === 0 ? 'border-green-500/50' : isRedlining ? '' : 'border-slate-300 dark:border-slate-600'}
        `}
      >
        <span className={`text-3xl font-black font-mono ${getGearTextClass()}`}>
          {getGearText()}
        </span>
      </div>
      <span className="text-[10px] font-mono text-slate-500 font-bold">{t('dash.gear')}</span>
    </div>
  );
};
