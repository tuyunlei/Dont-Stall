import React from 'react';

import { ControlAction, KeyMapping } from '../../../config/controls';
import { useLanguage } from '../../contexts/LanguageContext';

import { LabeledKey } from './LabeledKey';

interface DirtLayoutProps {
  mapping: KeyMapping;
}

export const DirtLayout: React.FC<DirtLayoutProps> = ({ mapping }) => {
  const getKey = (action: ControlAction) => mapping[action]?.[0] || '';
  const { t } = useLanguage();

  return (
    <div className="flex gap-6 justify-center select-none scale-90">
      {/* Left Hand: QWAZSX */}
      <div className="flex flex-col gap-2">
        <div className="flex gap-2">
          <LabeledKey
            labelKey="label.engine"
            keyLabel={getKey(ControlAction.START_ENGINE)}
            colorClass="text-green-600"
          />
          <LabeledKey
            labelKey="label.reset"
            keyLabel={getKey(ControlAction.RESET)}
            colorClass="text-red-500"
          />
        </div>
        <div className="flex gap-2 ml-4">
          <LabeledKey
            labelKey="label.thr"
            keyLabel={getKey(ControlAction.THROTTLE)}
            colorClass="bg-slate-200 dark:bg-slate-600 border-b-blue-400"
            labelColorClass="text-blue-500"
          />
          <LabeledKey labelKey="label.shift_up" keyLabel={getKey(ControlAction.SHIFT_UP)} />
        </div>
        <div className="flex gap-2 ml-8">
          <LabeledKey
            labelKey="label.brk"
            keyLabel={getKey(ControlAction.BRAKE)}
            colorClass="bg-slate-200 dark:bg-slate-600 border-b-red-400"
            labelColorClass="text-red-500"
          />
          <LabeledKey labelKey="label.shift_down" keyLabel={getKey(ControlAction.SHIFT_DOWN)} />
        </div>
        <div className="mt-auto text-center text-[9px] text-slate-400 font-bold border-t border-slate-200 dark:border-slate-700 pt-1 mt-1">
          {t('label.left_hand')}
        </div>
      </div>

      <div className="w-px bg-slate-200 dark:bg-slate-700"></div>

      {/* Right Hand: L , . */}
      <div className="flex flex-col gap-2 items-center">
        <div className="flex flex-col items-center mb-1">
          <LabeledKey labelKey="label.clutch" keyLabel={getKey(ControlAction.CLUTCH)} size="sm" />
        </div>
        <div className="flex gap-2">
          <LabeledKey
            labelKey="label.left"
            keyLabel={getKey(ControlAction.LEFT)}
            colorClass="bg-slate-200 dark:bg-slate-600 border-b-blue-400"
            labelColorClass="text-blue-500"
          />
          <LabeledKey
            labelKey="label.right"
            keyLabel={getKey(ControlAction.RIGHT)}
            colorClass="bg-slate-200 dark:bg-slate-600 border-b-blue-400"
            labelColorClass="text-blue-500"
          />
        </div>

        <div className="mt-2">
          <LabeledKey
            labelKey="label.handbrake"
            keyLabel={getKey(ControlAction.HANDBRAKE)}
            size="sm"
            widthClass="w-24"
          />
        </div>

        <div className="mt-auto text-center text-[9px] text-slate-400 font-bold border-t border-slate-200 dark:border-slate-700 pt-1 mt-1 w-full">
          {t('label.right_hand')}
        </div>
      </div>
    </div>
  );
};
