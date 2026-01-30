import { useEffect, RefObject } from 'react';

import { useGameLoopState } from '../../contexts/GameLoopContext';

interface AnimationConfig {
  pivotX: number;
  pivotY: number;
}

export const useHandbrakeLeverAnimation = (
  leverRef: RefObject<SVGGElement | null>,
  config: AnimationConfig
): void => {
  const latestStateRef = useGameLoopState();
  const { pivotX, pivotY } = config;

  useEffect(() => {
    if (!latestStateRef) return;

    let rafId: number;

    const loop = () => {
      if (latestStateRef.current) {
        const currentVal = latestStateRef.current.handbrakeInput;
        const currentAngle = 75 - currentVal * 90;

        if (leverRef.current) {
          leverRef.current.setAttribute(
            'transform',
            `rotate(${currentAngle}, ${pivotX}, ${pivotY})`
          );
        }
      }
      rafId = requestAnimationFrame(loop);
    };

    rafId = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(rafId);
  }, [latestStateRef, leverRef, pivotX, pivotY]);
};
