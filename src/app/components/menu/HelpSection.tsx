import React from 'react';

import { useLanguage } from '../../contexts/LanguageContext';

export const HelpSection: React.FC = () => {
  const { t } = useLanguage();

  return (
    <div className="mt-8 pt-6 border-t border-slate-200 dark:border-slate-800 grid grid-cols-2 gap-8 text-sm text-slate-500">
      <div>
        <h4 className="font-bold text-slate-700 dark:text-slate-300 mb-2">{t('help.basic')}</h4>
        <div className="grid grid-cols-2 gap-2 font-mono">
          <span>{t('key.throttle')}</span>
          <span>{t('key.brake')}</span>
          <span>{t('key.steer')}</span>
          <span>{t('key.clutch')}</span>
        </div>
      </div>
      <div>
        <h4 className="font-bold text-slate-700 dark:text-slate-300 mb-2">{t('help.advanced')}</h4>
        <div className="grid grid-cols-2 gap-2 font-mono">
          <span>{t('key.shift')}</span>
          <span>{t('key.start_engine')}</span>
          <span>{t('key.reset')}</span>
        </div>
      </div>
    </div>
  );
};
