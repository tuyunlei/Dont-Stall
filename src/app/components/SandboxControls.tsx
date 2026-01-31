import React from 'react';

import { CarConfig } from '../../config/types';
import { useLanguage } from '../contexts/LanguageContext';

import { ChassisControls } from './sandbox/ChassisControls';
import { ControlsInputGroup } from './sandbox/ControlsInputGroup';
import { EngineControls } from './sandbox/EngineControls';
import { PresetSelector } from './sandbox/PresetSelector';

interface SandboxControlsProps {
  config: CarConfig;
  onUpdate: (newConfig: CarConfig) => void;
}

export const SandboxControls: React.FC<SandboxControlsProps> = ({ config, onUpdate }) => {
  const { t } = useLanguage();

  const updateEngine = (key: keyof typeof config.engine, val: number) => {
    onUpdate({ ...config, name: 'Custom', engine: { ...config.engine, [key]: val } });
  };

  const updateFriction = (key: string, val: number) => {
    onUpdate({
      ...config,
      name: 'Custom',
      engine: { ...config.engine, frictionCoef: { ...config.engine.frictionCoef, [key]: val } },
    });
  };

  const updateChassis = (key: keyof typeof config.chassis, val: number) => {
    onUpdate({ ...config, name: 'Custom', chassis: { ...config.chassis, [key]: val } });
  };

  const updateControls = (key: keyof typeof config.controls, val: number) => {
    onUpdate({ ...config, name: 'Custom', controls: { ...config.controls, [key]: val } });
  };

  return (
    <div className="fixed right-0 top-0 h-full w-80 bg-white/95 dark:bg-slate-900/95 backdrop-blur border-l border-slate-200 dark:border-slate-700 p-6 overflow-y-auto shadow-xl z-30 transition-colors duration-300">
      <h2 className="text-xl font-bold mb-4 text-slate-800 dark:text-white border-b border-slate-200 dark:border-slate-700 pb-2">
        {t('sandbox.title')}
      </h2>
      <PresetSelector onSelect={onUpdate} />
      <div className="space-y-6">
        <EngineControls
          config={config}
          onUpdateEngine={updateEngine}
          onUpdateFriction={updateFriction}
        />
        <ChassisControls config={config} onUpdateChassis={updateChassis} />
        <ControlsInputGroup config={config} onUpdateControls={updateControls} />
      </div>
    </div>
  );
};
