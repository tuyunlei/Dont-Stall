import React from 'react';

import { ControlAction, KeyMapping } from '../../../config/controls';
import { useLanguage } from '../../contexts/LanguageContext';

import { BindingRow } from './BindingRow';

interface BindingGroupProps {
  label: string;
  actions: ControlAction[];
  showHint?: boolean;
  currentMapping: KeyMapping;
  listeningAction: ControlAction | null;
  onStartListening: (action: ControlAction) => void;
  onRemoveKey: (action: ControlAction, key: string) => void;
}

export const BindingGroup: React.FC<BindingGroupProps> = ({
  label,
  actions,
  showHint,
  currentMapping,
  listeningAction,
  onStartListening,
  onRemoveKey,
}) => {
  const { t } = useLanguage();

  return (
    <div>
      <div className="flex items-center gap-2 border-b border-slate-200 dark:border-slate-800 pb-2 mb-4">
        <h4 className="text-xs font-bold text-slate-400 dark:text-slate-500 uppercase tracking-widest">
          {label}
        </h4>
        {showHint && (
          <div className="group/hint relative ml-auto cursor-help">
            <svg
              className="w-4 h-4 text-slate-400 dark:text-slate-600"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"
              />
            </svg>
            <div className="absolute right-0 bottom-full mb-2 w-48 p-2 bg-slate-800 text-slate-200 text-xs rounded shadow-lg pointer-events-none opacity-0 group-hover/hint:opacity-100 transition-opacity z-10">
              {t('controls.hint.double_tap')}
              <div className="absolute right-1 top-full border-4 border-transparent border-t-slate-800"></div>
            </div>
          </div>
        )}
      </div>
      <div className="grid grid-cols-1 gap-3">
        {actions.map((action) => (
          <BindingRow
            key={action}
            action={action}
            keys={currentMapping[action] || []}
            isListening={listeningAction === action}
            onStartListening={() => onStartListening(action)}
            onRemoveKey={(key) => onRemoveKey(action, key)}
          />
        ))}
      </div>
    </div>
  );
};
