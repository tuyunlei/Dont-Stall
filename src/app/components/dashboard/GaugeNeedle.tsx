import React, { forwardRef } from 'react';

interface GaugeNeedleProps {
  cx: number;
  cy: number;
  radius: number;
  initialAngle: number;
}

export const GaugeNeedle = forwardRef<SVGGElement, GaugeNeedleProps>(
  ({ cx, cy, radius, initialAngle }, ref) => {
    return (
      <g
        ref={ref}
        transform={`rotate(${initialAngle}, ${cx}, ${cy})`}
        className="will-change-transform"
      >
        <path
          d={`M${cx - 1},${cy} L${cx},${cy - radius + 4} L${cx + 1},${cy}`}
          fill="black"
          opacity="0.3"
          filter="blur(2px)"
          transform="translate(1, 1)"
        />
        <path
          d={`M${cx - 2},${cy + 8} L${cx},${cy - radius + 2} L${cx + 2},${cy + 8}`}
          fill="url(#needle-gradient)"
        />
        <circle cx={cx} cy={cy} r="3" fill="#cbd5e1" />
        <circle cx={cx} cy={cy} r="1.5" fill="#1e293b" />
      </g>
    );
  }
);

GaugeNeedle.displayName = 'GaugeNeedle';
