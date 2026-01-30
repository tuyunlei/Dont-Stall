import { useRef } from 'react';

import { TIMING_CONSTANTS } from '../constants';

export function useFpsCounter() {
  const fpsRef = useRef<HTMLDivElement>(null);
  const stats = useRef<{ frames: number; lastTime: number } | null>(null);

  // Lazy initialization to avoid calling performance.now() during render
  const getStats = () => {
    if (!stats.current) {
      stats.current = { frames: 0, lastTime: performance.now() };
    }
    return stats.current;
  };

  const updateFps = () => {
    const now = performance.now();
    const s = getStats();
    s.frames++;
    if (now - s.lastTime >= TIMING_CONSTANTS.FPS_CALC_INTERVAL) {
      const fps = Math.round((s.frames * 1000) / (now - s.lastTime));
      if (fpsRef.current) {
        fpsRef.current.textContent = `FPS: ${fps}`;
      }
      s.frames = 0;
      s.lastTime = now;
    }
  };

  return { fpsRef, updateFps };
}
