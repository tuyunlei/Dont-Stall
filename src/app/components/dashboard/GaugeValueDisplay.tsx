import React, { forwardRef } from 'react';

interface GaugeValueDisplayProps {
  value: number;
  label: string;
  unit: string;
  textColor: string;
}

export const GaugeValueDisplay = forwardRef<HTMLSpanElement, GaugeValueDisplayProps>(
  ({ value, label, unit, textColor }, ref) => {
    return (
      <div className="absolute top-[60%] flex flex-col items-center pointer-events-none">
        <span
          ref={ref}
          className="text-2xl font-bold font-mono tracking-tighter drop-shadow-md"
          style={{ color: textColor }}
        >
          {Math.round(value)}
        </span>
        <div className="flex flex-col items-center -mt-1">
          <span className="text-[10px] text-slate-500 font-bold uppercase">{label}</span>
          <span className="text-[9px] text-slate-500 font-mono">{unit}</span>
        </div>
      </div>
    );
  }
);

GaugeValueDisplay.displayName = 'GaugeValueDisplay';
