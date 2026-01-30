import React from 'react';

import { describeArc, mapValueToAngle } from '../../../utils/math';

export interface Zone {
  min: number;
  max: number;
  color: string;
  width?: number;
  opacity?: number;
}

interface GaugeZonesProps {
  zones: Zone[];
  min: number;
  max: number;
  cx: number;
  cy: number;
  radius: number;
}

export const GaugeZones: React.FC<GaugeZonesProps> = ({ zones, min, max, cx, cy, radius }) => {
  return (
    <>
      {zones.map((zone, i) => {
        const zMin = Math.max(min, zone.min);
        const zMax = Math.min(max, zone.max);
        if (zMin >= zMax) return null;
        const start = mapValueToAngle(zMin, min, max);
        const end = mapValueToAngle(zMax, min, max);
        return (
          <path
            key={`zone-${i}`}
            d={describeArc(cx, cy, radius, start, end)}
            fill="none"
            stroke={zone.color}
            strokeWidth={zone.width || 6}
            strokeOpacity={zone.opacity || 1}
            strokeLinecap="butt"
          />
        );
      })}
    </>
  );
};
