import React from 'react';

import { Theme } from '../../contexts/ThemeContext';

import { MenuIcon } from './MenuIcon';
import { ThemeIcon } from './ThemeIcon';

interface NavButtonsProps {
  theme: Theme;
  language: string;
  menuLabel: string;
  onCycleTheme: () => void;
  onToggleLanguage: () => void;
  onMenuOpen: () => void;
}

export const NavButtons: React.FC<NavButtonsProps> = ({
  theme,
  language,
  menuLabel,
  onCycleTheme,
  onToggleLanguage,
  onMenuOpen,
}) => (
  <div className="flex gap-4">
    <button
      onClick={onCycleTheme}
      className="p-2 bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 border border-slate-300 dark:border-slate-600 rounded text-slate-600 dark:text-slate-300 transition-all"
      title={`Theme: ${theme}`}
    >
      <ThemeIcon theme={theme} />
    </button>

    <button
      onClick={onToggleLanguage}
      className="px-3 py-1.5 bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 border border-slate-300 dark:border-slate-600 rounded text-xs font-bold font-mono text-slate-600 dark:text-slate-300 transition-all"
    >
      {language === 'zh-CN' ? 'EN' : '中文'}
    </button>

    <button
      onClick={onMenuOpen}
      className="px-4 py-2 bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 border border-slate-300 dark:border-slate-600 rounded text-sm font-semibold text-slate-700 dark:text-slate-200 transition-all flex items-center gap-2"
    >
      <MenuIcon />
      {menuLabel}
    </button>
  </div>
);
