import React from 'react';

import { ALL_COURSES } from '../../config/courses';
import { LessonDefinition } from '../../game/lessonTypes';
import { GameProgress } from '../../game/progress';
import { AppGameMode, GameMode } from '../../game/types';
import { useLanguage } from '../contexts/LanguageContext';

import { CourseSection } from './menu/CourseSection';
import { HelpSection } from './menu/HelpSection';
import { SandboxButton } from './menu/SandboxButton';
import { ToolButtons } from './menu/ToolButtons';

interface MainMenuProps {
  gameMode: AppGameMode;
  activeLesson: LessonDefinition | undefined;
  progress: GameProgress;
  onClose: () => void;
  onEnterSandbox: () => void;
  onStartLesson: (lesson: LessonDefinition) => void;
  onOpenControls: () => void;
  onOpenTests: () => void;
}

export const MainMenu: React.FC<MainMenuProps> = ({
  gameMode,
  activeLesson,
  progress,
  onClose,
  onEnterSandbox,
  onStartLesson,
  onOpenControls,
  onOpenTests,
}) => {
  const { t } = useLanguage();

  return (
    <div className="fixed inset-0 z-50 bg-slate-200/50 dark:bg-slate-900/95 backdrop-blur-sm flex items-center justify-center p-8">
      <div className="max-w-5xl w-full bg-white dark:bg-slate-900 p-8 rounded-2xl border border-slate-200 dark:border-slate-700 shadow-2xl overflow-y-auto max-h-[90vh]">
        <div className="flex justify-between items-end mb-8 border-b border-slate-200 dark:border-slate-700 pb-4">
          <div>
            <h2 className="text-3xl font-bold text-slate-900 dark:text-white mb-2">
              {t('menu.title')}
            </h2>
            <p className="text-slate-500 dark:text-slate-400">{t('menu.desc')}</p>
          </div>
          <button
            onClick={onClose}
            className="text-slate-400 hover:text-slate-900 dark:hover:text-white transition-colors"
          >
            {t('menu.close')}
          </button>
        </div>

        {ALL_COURSES.map((course) => (
          <CourseSection
            key={course.id}
            course={course}
            progress={progress}
            activeLessonId={gameMode === 'LESSON' ? activeLesson?.id : undefined}
            onStartLesson={onStartLesson}
          />
        ))}

        <h3 className="text-xs font-bold text-slate-400 dark:text-slate-500 uppercase tracking-widest mb-4 border-t border-slate-200 dark:border-slate-800 pt-8">
          {t('menu.free_practice')}
        </h3>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mb-8">
          <SandboxButton isActive={gameMode === GameMode.SANDBOX} onClick={onEnterSandbox} />
        </div>

        <ToolButtons onOpenControls={onOpenControls} onOpenTests={onOpenTests} />
        <HelpSection />
      </div>
    </div>
  );
};
