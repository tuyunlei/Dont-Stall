import { mapValueToAngle, polarToCartesian } from '../../../utils/math';

export interface TickData {
  type: 'major' | 'minor';
  key: string;
  x1: number;
  y1: number;
  x2: number;
  y2: number;
  label?: {
    x: number;
    y: number;
    text: string;
  };
}

export interface GaugeTicksConfig {
  cx: number;
  cy: number;
  radius: number;
  min: number;
  max: number;
  majorTicksCount: number;
  minorTicksPerMajor: number;
  labelDivider: number;
}

export const generateTicks = (config: GaugeTicksConfig): TickData[] => {
  const { cx, cy, radius, min, max, majorTicksCount, minorTicksPerMajor, labelDivider } = config;
  const ticks: TickData[] = [];
  const totalRange = max - min;
  const majorStep = totalRange / majorTicksCount;

  for (let v = min; v <= max; v += majorStep) {
    const angle = mapValueToAngle(v, min, max);
    const p1 = polarToCartesian(cx, cy, radius, angle);
    const p2 = polarToCartesian(cx, cy, radius - 8, angle);
    const labelRadius = radius - 18;
    const pLabel = polarToCartesian(cx, cy, labelRadius, angle);

    ticks.push({
      type: 'major',
      key: `maj-${v}`,
      x1: p1.x,
      y1: p1.y,
      x2: p2.x,
      y2: p2.y,
      label: {
        x: pLabel.x,
        y: pLabel.y,
        text: Math.round(v / labelDivider).toString(),
      },
    });

    if (v < max) {
      const minorStep = majorStep / (minorTicksPerMajor + 1);
      for (let m = 1; m <= minorTicksPerMajor; m++) {
        const minorV = v + m * minorStep;
        if (minorV > max) break;
        const mAngle = mapValueToAngle(minorV, min, max);
        const mp1 = polarToCartesian(cx, cy, radius, mAngle);
        const mp2 = polarToCartesian(cx, cy, radius - 4, mAngle);
        ticks.push({
          type: 'minor',
          key: `min-${minorV}`,
          x1: mp1.x,
          y1: mp1.y,
          x2: mp2.x,
          y2: mp2.y,
        });
      }
    }
  }

  return ticks;
};
