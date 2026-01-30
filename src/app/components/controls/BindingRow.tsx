import React from 'react';

import { ControlAction } from '../../../config/controls';
import { useLanguage } from '../../contexts/LanguageContext';
import { KeyCap } from '../KeyCap';

interface BindingRowProps {
  action: ControlAction;
  keys: string[];
  isListening: boolean;
  onStartListening: () => void;
  onRemoveKey: (key: string) => void;
}

export const BindingRow: React.FC<BindingRowProps> = ({
  action,
  keys,
  isListening,
  onStartListening,
  onRemoveKey,
}) => {
  const { t } = useLanguage();
  const actionLabel =
    t(`key.${action.toLowerCase()}`) !== `key.${action.toLowerCase()}`
      ? t(`key.${action.toLowerCase()}`)
      : action;

  return (
    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 p-3 rounded-lg bg-white dark:bg-slate-800/50 border border-slate-200 dark:border-slate-700/50 hover:border-blue-300 dark:hover:border-slate-600 transition-colors group">
      <span className="font-medium text-sm text-slate-700 dark:text-slate-300 pl-1">
        {actionLabel}
      </span>

      <div className="flex items-center gap-2 flex-wrap justify-end">
        {keys.length === 0 && (
          <span className="text-xs text-red-400 italic mr-2 bg-red-50 dark:bg-red-900/10 px-2 py-0.5 rounded">
            {t('controls.unbound')}
          </span>
        )}

        {keys.map((key) => (
          <div key={key} className="relative group/key">
            <KeyCap label={key} size="md" className="shadow-sm" />
            <button
              onClick={() => onRemoveKey(key)}
              className="absolute -top-2 -right-2 bg-red-500 text-white rounded-full w-4 h-4 flex items-center justify-center text-[10px] opacity-0 group-hover/key:opacity-100 transition-all scale-75 group-hover/key:scale-100 shadow-md z-10"
              title="Unbind Key"
            >
              ×
            </button>
          </div>
        ))}

        <button
          onClick={onStartListening}
          className={`ml-2 text-xs font-bold px-3 py-1.5 rounded border transition-all min-w-[3rem] ${
            isListening
              ? 'bg-blue-500 text-white border-blue-600 animate-pulse ring-2 ring-blue-300 dark:ring-blue-900'
              : 'bg-slate-50 dark:bg-slate-700 text-slate-500 dark:text-slate-400 border-slate-200 dark:border-slate-600 hover:bg-white dark:hover:bg-slate-600 hover:border-slate-300 dark:hover:border-slate-500'
          }`}
        >
          {isListening ? '...' : '+'}
        </button>
      </div>
    </div>
  );
};
