import React, { useRef } from 'react';

import { PhysicsState } from '../../../physics/types';
import { describeArc, mapValueToAngle } from '../../../utils/math';

import { GaugeNeedle } from './GaugeNeedle';
import { GaugeTicks } from './GaugeTicks';
import { GaugeZones, Zone } from './GaugeZones';
import { useGaugeAnimation } from './useGaugeAnimation';

interface GaugeProps {
  value: number;
  valueAccessor: (state: PhysicsState) => number;
  min?: number;
  max: number;
  label: string;
  unit: string;
  zones?: Zone[];
  majorTicksCount?: number;
  minorTicksPerMajor?: number;
  labelDivider?: number;
  isDark?: boolean;
}

const CX = 64;
const CY = 64;
const RADIUS = 56;
const START_ANGLE = -135;
const END_ANGLE = 135;
const TOTAL_ANGLE = 270;

export const Gauge: React.FC<GaugeProps> = ({
  value,
  valueAccessor,
  min = 0,
  max,
  label,
  unit,
  zones = [],
  majorTicksCount = 5,
  minorTicksPerMajor = 4,
  labelDivider = 1,
  isDark = true,
}) => {
  const needleRef = useRef<SVGGElement>(null);
  const textRef = useRef<HTMLSpanElement>(null);
  const initialAngle = mapValueToAngle(value, min, max);

  useGaugeAnimation(valueAccessor, needleRef, textRef, value, {
    min,
    max,
    startAngle: START_ANGLE,
    totalAngle: TOTAL_ANGLE,
    cx: CX,
    cy: CY,
  });

  const strokeColor = isDark ? '#e2e8f0' : '#334155';
  const subTickColor = isDark ? '#64748b' : '#94a3b8';
  const labelColor = isDark ? '#94a3b8' : '#64748b';
  const ringColor = isDark ? '#1e293b' : '#cbd5e1';
  const textColor = isDark ? 'white' : '#1e293b';

  return (
    <div className="relative w-48 h-48 flex items-center justify-center">
      <svg
        width="100%"
        height="100%"
        viewBox="0 0 128 128"
        className="overflow-visible select-none"
      >
        <defs>
          <linearGradient id="needle-gradient" x1="0" y1="0" x2="1" y2="0">
            <stop offset="0%" stopColor="#ef4444" />
            <stop offset="100%" stopColor="#b91c1c" />
          </linearGradient>
        </defs>
        <path
          d={describeArc(CX, CY, RADIUS, START_ANGLE, END_ANGLE)}
          fill="none"
          stroke={ringColor}
          strokeWidth="6"
          strokeLinecap="round"
        />
        <GaugeZones zones={zones} min={min} max={max} cx={CX} cy={CY} radius={RADIUS} />
        <GaugeTicks
          cx={CX}
          cy={CY}
          radius={RADIUS}
          min={min}
          max={max}
          majorTicksCount={majorTicksCount}
          minorTicksPerMajor={minorTicksPerMajor}
          labelDivider={labelDivider}
          strokeColor={strokeColor}
          subTickColor={subTickColor}
          labelColor={labelColor}
        />
        <GaugeNeedle ref={needleRef} cx={CX} cy={CY} radius={RADIUS} initialAngle={initialAngle} />
      </svg>
      <div className="absolute top-[60%] flex flex-col items-center pointer-events-none">
        <span
          ref={textRef}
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
    </div>
  );
};
