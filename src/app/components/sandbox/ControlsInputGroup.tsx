import React from 'react';

import { CarConfig } from '../../../config/types';
import { useLanguage } from '../../contexts/LanguageContext';

import { ControlGroup } from './ControlGroup';
import { Slider } from './Slider';

interface ControlsInputGroupProps {
  config: CarConfig;
  onUpdateControls: (key: keyof CarConfig['controls'], val: number) => void;
}

export const ControlsInputGroup: React.FC<ControlsInputGroupProps> = ({
  config,
  onUpdateControls,
}) => {
  const { t } = useLanguage();

  return (
    <ControlGroup label={t('sandbox.group.controls')}>
      <Slider
        label="Throttle Lag (Tau)"
        value={config.controls.throttleTau}
        min={0.01}
        max={0.5}
        step={0.01}
        onChange={(v) => onUpdateControls('throttleTau', v)}
      />
    </ControlGroup>
  );
};
