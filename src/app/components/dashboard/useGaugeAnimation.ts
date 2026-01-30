import { useEffect, useRef, RefObject } from 'react';

import { PhysicsState } from '../../../physics/types';
import { lerp } from '../../../utils/math';
import { useGameLoopState } from '../../contexts/GameLoopContext';

interface GaugeAnimationConfig {
  min: number;
  max: number;
  startAngle: number;
  totalAngle: number;
  cx: number;
  cy: number;
}

export const useGaugeAnimation = (
  valueAccessor: (state: PhysicsState) => number,
  needleRef: RefObject<SVGGElement | null>,
  textRef: RefObject<HTMLSpanElement | null>,
  initialValue: number,
  config: GaugeAnimationConfig
): void => {
  const latestStateRef = useGameLoopState();
  const currentValRef = useRef(initialValue);
  const { min, max, startAngle, totalAngle, cx, cy } = config;

  useEffect(() => {
    if (!latestStateRef) return;

    let rafId: number;

    const loop = () => {
      if (latestStateRef.current) {
        const target = valueAccessor(latestStateRef.current);
        currentValRef.current = lerp(currentValRef.current, target, 0.2);

        const clamped = Math.min(max, Math.max(min, currentValRef.current));
        const ratio = (clamped - min) / (max - min);
        const angle = startAngle + ratio * totalAngle;

        if (needleRef.current) {
          needleRef.current.setAttribute('transform', `rotate(${angle}, ${cx}, ${cy})`);
        }

        if (textRef.current) {
          textRef.current.textContent = Math.round(currentValRef.current).toString();
        }
      }
      rafId = requestAnimationFrame(loop);
    };

    rafId = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(rafId);
  }, [latestStateRef, valueAccessor, min, max, startAngle, totalAngle, cx, cy, needleRef, textRef]);
};
