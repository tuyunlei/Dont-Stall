import React from 'react';

import { LessonDefinition } from '../../../game/lessonTypes';
import { LessonUnlockStatus } from '../../../game/progress';
import { useLanguage } from '../../contexts/LanguageContext';

import { LessonCardTheme } from './lessonCardStyles';

interface LessonCardProps {
  lesson: LessonDefinition;
  status: LessonUnlockStatus;
  isActive: boolean;
  theme: LessonCardTheme;
  onClick: () => void;
}

export const LessonCard: React.FC<LessonCardProps> = ({
  lesson,
  status,
  isActive,
  theme,
  onClick,
}) => {
  const { t } = useLanguage();
  const isLocked = status === 'LOCKED';

  const statusIcon =
    status === 'LOCKED' ? (
      <span className="text-slate-400">🔒</span>
    ) : status === 'COMPLETED' ? (
      <span className="text-green-500 font-bold">✓</span>
    ) : null;

  return (
    <button
      onClick={onClick}
      disabled={isLocked}
      className={`
        text-left p-5 rounded-xl border transition-all group relative overflow-hidden flex flex-col h-full shadow-sm hover:shadow-md
        ${isLocked ? theme.cardLocked : theme.card}
        ${isActive ? `ring-2 ${theme.ring}` : ''}
      `}
    >
      <div className="flex-1 mb-2">
        <div className="flex justify-between items-start mb-1">
          <h3
            className={`text-base font-bold z-10 relative ${isLocked ? theme.titleLocked : theme.title}`}
          >
            {t(lesson.titleKey)}
          </h3>
          <div className="z-10 relative">{statusIcon}</div>
        </div>
        <p
          className={`text-xs z-10 relative mt-1 line-clamp-3 ${isLocked ? theme.descLocked : theme.desc}`}
        >
          {isLocked ? t('menu.locked') : t(lesson.descriptionKey)}
        </p>
      </div>
      {!isLocked && (
        <div className={`mt-auto pt-2 border-t flex gap-1 flex-wrap ${theme.border}`}>
          {lesson.skills.slice(0, 3).map((skill) => (
            <span
              key={skill}
              className={`px-1.5 py-0.5 rounded text-[10px] font-bold opacity-70 ${theme.tag}`}
            >
              {skill.replace('_', ' ')}
            </span>
          ))}
        </div>
      )}
    </button>
  );
};
