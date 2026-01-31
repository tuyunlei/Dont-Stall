import React from 'react';

import { CarConfig } from '../../../config/types';
import { useLanguage } from '../../contexts/LanguageContext';

import { ControlGroup } from './ControlGroup';
import { Slider } from './Slider';

interface ChassisControlsProps {
  config: CarConfig;
  onUpdateChassis: (key: keyof CarConfig['chassis'], val: number) => void;
}

export const ChassisControls: React.FC<ChassisControlsProps> = ({ config, onUpdateChassis }) => {
  const { t } = useLanguage();

  return (
    <ControlGroup label={t('sandbox.group.chassis')}>
      <Slider
        label="Mass (kg)"
        value={config.chassis.mass}
        min={800}
        max={3000}
        step={50}
        onChange={(v) => onUpdateChassis('mass', v)}
      />
      <Slider
        label="CG Height (m)"
        value={config.chassis.cgHeight}
        min={0.2}
        max={1.0}
        step={0.05}
        onChange={(v) => onUpdateChassis('cgHeight', v)}
      />
      <Slider
        label="Friction Coeff"
        value={config.chassis.tireFriction}
        min={0.5}
        max={2.0}
        step={0.1}
        onChange={(v) => onUpdateChassis('tireFriction', v)}
      />
      <Slider
        label="Front Stiffness"
        value={config.chassis.tireStiffnessFront}
        min={20000}
        max={150000}
        step={5000}
        onChange={(v) => onUpdateChassis('tireStiffnessFront', v)}
      />
    </ControlGroup>
  );
};
