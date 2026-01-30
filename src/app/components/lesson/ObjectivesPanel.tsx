import React from 'react';

import { ObjectiveRuntimeState, FailureMetadata } from '../../../game/lessonRuntime';
import { ObjectiveDefinition } from '../../../game/lessonTypes';
import { useLanguage } from '../../contexts/LanguageContext';

import { ObjectiveItem } from './ObjectiveItem';

interface ObjectivesPanelProps {
  lessonTitleKey: string;
  objectives: ObjectiveDefinition[];
  objectiveStates: Map<string, ObjectiveRuntimeState>;
  isFailed: boolean;
  failureReason?: { code: string; meta?: FailureMetadata };
  onRetry: () => void;
  onExit: () => void;
}

export const ObjectivesPanel: React.FC<ObjectivesPanelProps> = ({
  lessonTitleKey,
  objectives,
  objectiveStates,
  isFailed,
  failureReason,
  onRetry,
  onExit,
}) => {
  const { t } = useLanguage();
  const failCode = failureReason?.code || 'generic';

  return (
    <div className="pointer-events-auto w-80 self-start">
      <div
        className={`p-4 rounded-xl shadow-lg border backdrop-blur-md transition-all duration-500
          ${isFailed ? 'bg-red-900/90 border-red-500' : 'bg-slate-900/80 border-slate-700'}`}
      >
        <div className="flex justify-between items-start mb-2">
          <div>
            <h6 className="text-[10px] font-bold uppercase tracking-widest text-slate-400">
              {t('lesson.current_task')}
            </h6>
            <h3 className="text-lg font-bold text-white leading-tight">{t(lessonTitleKey)}</h3>
          </div>
          <div
            className={`px-2 py-1 rounded text-xs font-bold uppercase
              ${isFailed ? 'bg-red-500 text-white' : 'bg-blue-600 text-white animate-pulse'}`}
          >
            {isFailed ? t('lesson.status.failed') : t('lesson.status.running')}
          </div>
        </div>

        <div className="space-y-2 mt-4">
          {objectives.map((obj) => (
            <ObjectiveItem key={obj.id} objective={obj} state={objectiveStates.get(obj.id)} />
          ))}
        </div>

        {isFailed && (
          <div className="mt-4 p-3 bg-red-950/50 border border-red-800 rounded text-xs text-red-200">
            <strong>{t('lesson.fail_reason')}:</strong>
            <br />
            {failCode === 'score_too_low'
              ? `${t('lesson.fail.score_too_low')} (${failureReason?.meta?.score}/${failureReason?.meta?.passingScore})`
              : t(`lesson.fail.${failCode}`)}
          </div>
        )}

        {isFailed && (
          <div className="mt-6 flex gap-2 animate-fade-in">
            <button
              onClick={onRetry}
              className="flex-1 py-2 px-3 bg-white/10 hover:bg-white/20 border border-white/20 rounded text-xs font-bold text-white uppercase tracking-wider transition-colors"
            >
              {t('lesson.action.retry')}
            </button>
            <button
              onClick={onExit}
              className="flex-1 py-2 px-3 bg-slate-800 hover:bg-slate-700 border border-slate-600 rounded text-xs font-bold text-slate-300 uppercase tracking-wider transition-colors"
            >
              {t('lesson.action.menu')}
            </button>
          </div>
        )}
      </div>
    </div>
  );
};
