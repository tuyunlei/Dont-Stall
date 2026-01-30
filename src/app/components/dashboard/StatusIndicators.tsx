import React from 'react';

import { useLanguage } from '../../contexts/LanguageContext';

interface StatusIndicatorsProps {
  isEngineOn: boolean;
  isStalled: boolean;
}

export const StatusIndicators: React.FC<StatusIndicatorsProps> = ({ isEngineOn, isStalled }) => {
  const { t } = useLanguage();

  return (
    <div className="absolute top-5 left-1/2 -translate-x-1/2 flex gap-4">
      <div
        className={`flex items-center gap-1 px-3 py-1 rounded-full border transition-colors ${isEngineOn ? 'bg-green-500/20 border-green-500 text-green-600 dark:text-green-400' : 'bg-slate-500/20 border-slate-500 text-slate-500'}`}
      >
        <div
          className={`w-2 h-2 rounded-full ${isEngineOn ? 'bg-green-500 shadow-[0_0_5px_currentColor]' : 'bg-slate-500'}`}
        />
        <span className="text-[10px] font-bold uppercase">{t('dash.engine_status')}</span>
      </div>

      {isStalled && (
        <div className="flex items-center gap-1 px-3 py-1 rounded-full bg-red-500 text-white animate-pulse shadow-lg shadow-red-500/50">
          <span className="text-xs font-bold uppercase">⚠️ {t('dash.stall_warning')}</span>
        </div>
      )}
    </div>
  );
};
