import React from 'react';

import { useLanguage } from '../../contexts/LanguageContext';

interface SandboxButtonProps {
  isActive: boolean;
  onClick: () => void;
}

export const SandboxButton: React.FC<SandboxButtonProps> = ({ isActive, onClick }) => {
  const { t } = useLanguage();

  return (
    <button
      onClick={onClick}
      className={`group text-left p-6 rounded-xl border transition-all duration-200 relative overflow-hidden ${
        isActive
          ? 'bg-indigo-600 border-indigo-500 shadow-lg shadow-indigo-500/30'
          : 'bg-slate-50 dark:bg-slate-800 border-slate-200 dark:border-slate-700 hover:bg-white dark:hover:bg-slate-750 hover:border-indigo-400 dark:hover:border-slate-500 hover:shadow-md'
      }`}
    >
      <div className="absolute top-0 right-0 p-4 opacity-10 group-hover:opacity-20 transition-opacity">
        <svg className="w-24 h-24" fill="currentColor" viewBox="0 0 24 24">
          <path d="M22.7 19l-9.1-9.1c.9-2.3.4-5-1.5-6.9-2-2-5-2.4-7.4-1.3L9 6 6 9 1.6 4.7C.4 7.1.9 10.1 2.9 12.1c1.9 1.9 4.6 2.4 6.9 1.5l9.1 9.1c.4.4 1 .4 1.4 0l2.3-2.3c.5-.4.5-1.1.1-1.4z" />
        </svg>
      </div>
      <h3
        className={`text-lg font-bold mb-2 ${isActive ? 'text-white' : 'text-slate-800 dark:text-indigo-100'}`}
      >
        {t('mode.sandbox.name')}
      </h3>
      <p
        className={`text-sm ${isActive ? 'text-indigo-100' : 'text-slate-500 dark:text-indigo-200'}`}
      >
        {t('mode.sandbox.desc')}
      </p>
    </button>
  );
};
