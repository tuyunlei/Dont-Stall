import React from 'react';

import { generateTicks, GaugeTicksConfig } from './gaugeUtils';

interface GaugeTicksProps extends GaugeTicksConfig {
  strokeColor: string;
  subTickColor: string;
  labelColor: string;
}

export const GaugeTicks: React.FC<GaugeTicksProps> = ({
  strokeColor,
  subTickColor,
  labelColor,
  ...config
}) => {
  const ticks = generateTicks(config);

  return (
    <g>
      {ticks.map((tick) =>
        tick.type === 'major' ? (
          <g key={tick.key}>
            <line
              x1={tick.x1}
              y1={tick.y1}
              x2={tick.x2}
              y2={tick.y2}
              stroke={strokeColor}
              strokeWidth="2"
            />
            {tick.label && (
              <text
                x={tick.label.x}
                y={tick.label.y}
                fill={labelColor}
                fontSize="8"
                fontWeight="600"
                textAnchor="middle"
                dominantBaseline="middle"
                fontFamily="monospace"
              >
                {tick.label.text}
              </text>
            )}
          </g>
        ) : (
          <line
            key={tick.key}
            x1={tick.x1}
            y1={tick.y1}
            x2={tick.x2}
            y2={tick.y2}
            stroke={subTickColor}
            strokeWidth="1"
          />
        )
      )}
    </g>
  );
};
