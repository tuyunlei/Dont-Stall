import React from 'react';

import { ObjectiveRuntimeState } from '../../../game/lessonRuntime';
import { ObjectiveDefinition } from '../../../game/lessonTypes';
import { useLanguage } from '../../contexts/LanguageContext';

interface ObjectiveItemProps {
  objective: ObjectiveDefinition;
  state: ObjectiveRuntimeState | undefined;
}

export const ObjectiveItem: React.FC<ObjectiveItemProps> = ({ objective, state }) => {
  const { t } = useLanguage();
  const isCompleted = state?.status === 'completed';
  const isHolding = (state?.currentHoldMs || 0) > 0 && !isCompleted;
  const progress = objective.mustHoldForMs
    ? Math.min(1.0, (state?.currentHoldMs || 0) / objective.mustHoldForMs)
    : 0;

  return (
    <div className="relative">
      <div
        className={`flex items-center gap-3 p-2 rounded border transition-all
          ${isCompleted ? 'bg-green-500/20 border-green-500/50' : 'bg-slate-800/50 border-slate-700'}`}
      >
        <div
          className={`w-5 h-5 rounded-full flex items-center justify-center text-xs border
            ${isCompleted ? 'bg-green-500 border-green-400 text-white' : 'bg-slate-700 border-slate-600 text-slate-400'}`}
        >
          {isCompleted ? '✓' : isHolding ? '⋯' : '○'}
        </div>
        <span
          className={`text-sm font-medium flex-1 ${isCompleted ? 'text-green-100' : 'text-slate-300'}`}
        >
          {t(objective.titleKey)}
        </span>
      </div>
      {isHolding && !isCompleted && (
        <div
          className="absolute bottom-0 left-0 h-0.5 bg-blue-500 transition-all duration-75 ease-linear"
          style={{ width: `${progress * 100}%` }}
        />
      )}
    </div>
  );
};
