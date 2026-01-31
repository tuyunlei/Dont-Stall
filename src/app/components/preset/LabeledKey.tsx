import React from 'react';

import { useLanguage } from '../../contexts/LanguageContext';
import { KeyCap } from '../KeyCap';

interface LabeledKeyProps {
  labelKey: string;
  keyLabel: string;
  size?: 'sm' | 'md' | 'lg';
  colorClass?: string;
  labelColorClass?: string;
  widthClass?: string;
}

export const LabeledKey: React.FC<LabeledKeyProps> = ({
  labelKey,
  keyLabel,
  size = 'sm',
  colorClass = '',
  labelColorClass = 'text-slate-400',
  widthClass = '',
}) => {
  const { t } = useLanguage();
  return (
    <div className={`flex flex-col items-center justify-end h-full ${widthClass}`}>
      <KeyCap label={keyLabel} size={size} className={`${colorClass} w-full`} />
      <span
        className={`text-[8px] font-bold mt-1 uppercase ${labelColorClass} text-center leading-none truncate w-full`}
      >
        {t(labelKey)}
      </span>
    </div>
  );
};
