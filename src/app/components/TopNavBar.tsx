import React from 'react';

import { LessonDefinition } from '../../game/lessonTypes';
import { AppGameMode, GameMode, LevelData } from '../../game/types';
import { useLanguage } from '../contexts/LanguageContext';
import { useTheme } from '../contexts/ThemeContext';

import { NavButtons } from './nav/NavButtons';

interface TopNavBarProps {
  gameMode: AppGameMode;
  activeLesson: LessonDefinition | undefined;
  currentLevel: LevelData;
  onMenuOpen: () => void;
}

export const TopNavBar: React.FC<TopNavBarProps> = ({
  gameMode,
  activeLesson,
  currentLevel,
  onMenuOpen,
}) => {
  const { t, language, setLanguage } = useLanguage();
  const { theme, setTheme } = useTheme();

  const toggleLanguage = () => {
    setLanguage(language === 'zh-CN' ? 'en-US' : 'zh-CN');
  };

  const cycleTheme = () => {
    if (theme === 'auto') setTheme('light');
    else if (theme === 'light') setTheme('dark');
    else setTheme('auto');
  };

  const getDisplayTitle = () => {
    if (gameMode === GameMode.SANDBOX) return t('app.mode.sandbox');
    if (gameMode === 'LESSON') return activeLesson ? t(activeLesson.titleKey) : 'Lesson';
    return t(currentLevel.name);
  };

  return (
    <div className="absolute top-0 left-0 right-0 h-16 bg-white/90 dark:bg-slate-900/90 backdrop-blur border-b border-slate-200 dark:border-slate-700 flex items-center justify-between px-6 z-20 shadow-sm dark:shadow-none transition-colors duration-300">
      <div className="flex items-center gap-4">
        <div className="flex items-center gap-2">
          <span className="w-3 h-3 bg-blue-500 rounded-full animate-pulse"></span>
          <h1 className="text-xl font-bold tracking-tight text-slate-900 dark:text-white">
            {t('app.title')}
          </h1>
        </div>
        <div className="h-6 w-px bg-slate-200 dark:bg-slate-700 mx-2"></div>
        <div className="text-sm text-slate-500 dark:text-slate-400 font-mono">
          {getDisplayTitle()}
        </div>
      </div>

      <NavButtons
        theme={theme}
        language={language}
        menuLabel={t('menu.switch')}
        onCycleTheme={cycleTheme}
        onToggleLanguage={toggleLanguage}
        onMenuOpen={onMenuOpen}
      />
    </div>
  );
};
