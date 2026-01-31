import React from 'react';

import { CarConfig } from '../../../config/types';
import { useLanguage } from '../../contexts/LanguageContext';

import { ControlGroup } from './ControlGroup';
import { Slider } from './Slider';

interface EngineControlsProps {
  config: CarConfig;
  onUpdateEngine: (key: keyof CarConfig['engine'], val: number) => void;
  onUpdateFriction: (key: string, val: number) => void;
}

export const EngineControls: React.FC<EngineControlsProps> = ({
  config,
  onUpdateEngine,
  onUpdateFriction,
}) => {
  const { t } = useLanguage();

  return (
    <ControlGroup label={t('sandbox.group.engine')}>
      <Slider
        label="Idle RPM"
        value={config.engine.idleRPM}
        min={500}
        max={1200}
        step={50}
        onChange={(v) => onUpdateEngine('idleRPM', v)}
      />
      <Slider
        label="Inertia (kg*m2)"
        value={config.engine.inertia}
        min={0.1}
        max={5.0}
        step={0.1}
        onChange={(v) => onUpdateEngine('inertia', v)}
      />
      <div className="pt-2 border-t border-slate-200 dark:border-slate-800">
        <label className="text-[10px] font-bold text-slate-500 mb-2 block">
          {t('sandbox.friction')}
        </label>
        <Slider
          label="c0 (Static)"
          value={config.engine.frictionCoef.c0 ?? 10}
          min={0}
          max={50}
          step={1}
          onChange={(v) => onUpdateFriction('c0', v)}
        />
        <Slider
          label="kPump (Vacuum)"
          value={config.engine.frictionCoef.kPump ?? 0.01}
          min={0}
          max={0.1}
          step={0.001}
          onChange={(v) => onUpdateFriction('kPump', v)}
        />
      </div>
    </ControlGroup>
  );
};
