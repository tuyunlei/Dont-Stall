import React from 'react';

import { ControlAction, KeyMapping } from '../../../config/controls';
import { useLanguage } from '../../contexts/LanguageContext';

import { BindingGroup } from './BindingGroup';

interface BindingGroupConfig {
  label: string;
  actions: ControlAction[];
  hint?: boolean;
}

interface BindingEditorProps {
  activePresetName: string;
  isModified: boolean;
  currentMapping: KeyMapping;
  listeningAction: ControlAction | null;
  onStartListening: (action: ControlAction) => void;
  onRemoveKey: (action: ControlAction, key: string) => void;
}

export const BindingEditor: React.FC<BindingEditorProps> = ({
  activePresetName,
  isModified,
  currentMapping,
  listeningAction,
  onStartListening,
  onRemoveKey,
}) => {
  const { t } = useLanguage();

  const groups: BindingGroupConfig[] = [
    {
      label: t('controls.group.steering'),
      actions: [
        ControlAction.LEFT,
        ControlAction.RIGHT,
        ControlAction.STEER_LEFT_INC,
        ControlAction.STEER_RIGHT_INC,
      ],
      hint: true,
    },
    {
      label: t('controls.group.throttle'),
      actions: [ControlAction.THROTTLE, ControlAction.THROTTLE_INC, ControlAction.THROTTLE_DEC],
      hint: true,
    },
    {
      label: t('controls.group.brake'),
      actions: [ControlAction.BRAKE, ControlAction.BRAKE_INC, ControlAction.BRAKE_DEC],
      hint: true,
    },
    {
      label: t('controls.group.clutch'),
      actions: [ControlAction.CLUTCH, ControlAction.CLUTCH_INC, ControlAction.CLUTCH_DEC],
      hint: true,
    },
    {
      label: t('controls.group.transmission'),
      actions: [ControlAction.SHIFT_UP, ControlAction.SHIFT_DOWN],
    },
    {
      label: t('controls.group.functions'),
      actions: [ControlAction.HANDBRAKE, ControlAction.START_ENGINE, ControlAction.RESET],
    },
  ];

  return (
    <div className="flex-1 p-6 md:p-8 bg-slate-50 dark:bg-slate-900 overflow-y-auto">
      <div className="flex justify-between items-end mb-6">
        <div>
          <h3 className="text-xl font-bold text-slate-800 dark:text-white flex items-center gap-2">
            {activePresetName}
          </h3>
          <p className="text-sm text-slate-500 dark:text-slate-400">
            {isModified ? t('controls.unsaved_changes') : t('controls.using_saved')}
          </p>
        </div>

        {isModified && (
          <span className="text-xs font-bold text-orange-500 bg-orange-100 dark:bg-orange-900/20 px-2 py-1 rounded border border-orange-200 dark:border-orange-800">
            {t('controls.modified')}
          </span>
        )}
      </div>

      <div className="space-y-8">
        {groups.map((group) => (
          <BindingGroup
            key={group.label}
            label={group.label}
            actions={group.actions}
            showHint={group.hint}
            currentMapping={currentMapping}
            listeningAction={listeningAction}
            onStartListening={onStartListening}
            onRemoveKey={onRemoveKey}
          />
        ))}
      </div>
    </div>
  );
};
