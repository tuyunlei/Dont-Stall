import React from 'react';

import { LessonResult } from '../../../game/lessonTypes';
import { useLanguage } from '../../contexts/LanguageContext';

interface SuccessModalProps {
  lessonTitleKey: string;
  result: LessonResult;
  onRetry: () => void;
  onExit: () => void;
}

const GRADE_COLORS: Record<string, string> = {
  S: 'bg-yellow-500 shadow-yellow-500/50 shadow-lg',
  A: 'bg-green-500',
  B: 'bg-blue-500',
  C: 'bg-orange-500',
  D: 'bg-red-500',
};

const GradeBadge: React.FC<{ grade: string }> = ({ grade }) => (
  <div
    className={`w-16 h-16 rounded-full flex items-center justify-center text-4xl font-black text-white border-4 border-white/20 ${GRADE_COLORS[grade] || 'bg-slate-500'}`}
  >
    {grade}
  </div>
);

export const SuccessModal: React.FC<SuccessModalProps> = ({
  lessonTitleKey,
  result,
  onRetry,
  onExit,
}) => {
  const { t } = useLanguage();

  return (
    <div className="absolute inset-0 flex items-center justify-center bg-black/50 backdrop-blur-sm pointer-events-auto animate-fade-in">
      <div className="bg-slate-900 border border-slate-700 rounded-2xl p-8 w-full max-w-md shadow-2xl relative overflow-hidden">
        <div className="absolute top-0 left-0 right-0 h-1 bg-gradient-to-r from-green-500 via-yellow-500 to-green-500"></div>

        <div className="flex justify-between items-start mb-6">
          <div>
            <h2 className="text-2xl font-black text-white italic uppercase tracking-tighter">
              {t('lesson.status.success')}
            </h2>
            <p className="text-slate-400 text-sm mt-1">{t(lessonTitleKey)}</p>
          </div>
          <GradeBadge grade={result.grade} />
        </div>

        <div className="space-y-4 mb-8">
          <div className="flex justify-between items-end border-b border-slate-800 pb-2">
            <span className="text-slate-400 text-sm font-bold uppercase">
              {t('lesson.result.score')}
            </span>
            <span className="text-4xl font-mono font-bold text-white">{result.score}</span>
          </div>

          <div className="grid grid-cols-2 gap-4 text-sm">
            <div className="bg-slate-800/50 p-2 rounded">
              <span className="block text-slate-500 text-xs uppercase">
                {t('lesson.result.time')}
              </span>
              <span className="font-mono text-slate-200">
                {(result.elapsedMs / 1000).toFixed(1)}s
              </span>
            </div>
            <div className="bg-slate-800/50 p-2 rounded">
              <span className="block text-slate-500 text-xs uppercase">
                {t('lesson.result.stalls')}
              </span>
              <span
                className={`font-mono ${result.stallCount > 0 ? 'text-red-400' : 'text-slate-200'}`}
              >
                {result.stallCount}
              </span>
            </div>
          </div>
        </div>

        <div className="flex gap-3">
          <button
            onClick={onRetry}
            className="flex-1 py-3 bg-slate-800 hover:bg-slate-700 text-slate-300 font-bold rounded-lg transition-colors border border-slate-600"
          >
            {t('lesson.action.retry')}
          </button>
          <button
            onClick={onExit}
            className="flex-1 py-3 bg-green-600 hover:bg-green-500 text-white font-bold rounded-lg shadow-lg shadow-green-900/20 transition-colors"
          >
            {t('lesson.action.next')}
          </button>
        </div>
      </div>
    </div>
  );
};
