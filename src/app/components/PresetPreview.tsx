import React from 'react';

import { KeyMapping } from '../../config/controls';

import { DirtLayout } from './preset/DirtLayout';
import { KeyboardPreview } from './preset/KeyboardPreview';
import { WASD_LAYOUT_CONFIG } from './preset/presetLayouts';

interface PresetPreviewProps {
  id: string;
  name: string;
  mapping: KeyMapping;
  isActive: boolean;
  onClick: () => void;
  onDelete?: () => void;
}

const DeleteButton: React.FC<{ onDelete: () => void }> = ({ onDelete }) => (
  <button
    onClick={(e) => {
      e.stopPropagation();
      onDelete();
    }}
    className="absolute -top-2 -right-2 p-1.5 bg-white dark:bg-slate-800 text-slate-400 hover:text-red-500 border border-slate-200 dark:border-slate-700 hover:border-red-500 rounded-full transition-all shadow-sm opacity-0 group-hover:opacity-100 scale-90 hover:scale-100"
    title="Delete Preset"
  >
    <svg className="w-3 h-3" fill="none" viewBox="0 0 24 24" stroke="currentColor">
      <path
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeWidth={2}
        d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"
      />
    </svg>
  </button>
);

const CustomPresetPlaceholder: React.FC = () => (
  <div className="text-center">
    <span className="text-xs text-slate-400 dark:text-slate-500 font-mono">Custom Preset</span>
    <div className="flex gap-1 justify-center mt-2 opacity-50">
      <div className="w-1 h-1 rounded-full bg-slate-400"></div>
      <div className="w-1 h-1 rounded-full bg-slate-400"></div>
      <div className="w-1 h-1 rounded-full bg-slate-400"></div>
    </div>
  </div>
);

export const PresetPreview: React.FC<PresetPreviewProps> = ({
  id,
  name,
  mapping,
  isActive,
  onClick,
  onDelete,
}) => {
  const renderContent = () => {
    if (id === 'wasd') return <KeyboardPreview layout={WASD_LAYOUT_CONFIG} mapping={mapping} />;
    if (id === 'dirt') return <DirtLayout mapping={mapping} />;
    return <CustomPresetPlaceholder />;
  };

  const borderClass = isActive
    ? 'border-blue-500 bg-blue-50 dark:bg-blue-900/20 shadow-md scale-[1.02]'
    : 'border-slate-200 dark:border-slate-700 hover:border-blue-300 dark:hover:border-slate-500 bg-white dark:bg-slate-800';

  return (
    <div
      onClick={onClick}
      className={`relative p-4 rounded-xl border-2 transition-all cursor-pointer group flex flex-col gap-3 ${borderClass}`}
    >
      <div className="flex justify-between items-start">
        <h3
          className={`font-bold text-sm ${isActive ? 'text-blue-700 dark:text-blue-300' : 'text-slate-700 dark:text-slate-200'}`}
        >
          {name}
        </h3>
        {isActive && (
          <span className="text-[9px] font-bold bg-blue-500 text-white px-1.5 py-0.5 rounded shadow-sm tracking-wider">
            ACTIVE
          </span>
        )}
      </div>

      <div className="pt-2 min-h-[5rem] flex items-center justify-center bg-slate-50 dark:bg-slate-900/50 rounded-lg overflow-hidden py-4">
        {renderContent()}
      </div>

      {onDelete && <DeleteButton onDelete={onDelete} />}
    </div>
  );
};
