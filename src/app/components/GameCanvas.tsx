import React, { useRef, useState, useCallback, useEffect } from 'react';

import { CarConfig } from '../../config/types';
import { LessonDefinition } from '../../game/lessonTypes';
import { LevelData, GameCanvasMode } from '../../game/types';
import { TIMING_CONSTANTS } from '../constants';
import { GameLoopProvider, useGameLoopSetter } from '../contexts/GameLoopContext';
import { useLanguage } from '../contexts/LanguageContext';
import { useCanvasResize } from '../hooks/useCanvasResize';
import { useFpsCounter } from '../hooks/useFpsCounter';
import { useGameLoop } from '../hooks/useGameLoop';
import { useInputControl } from '../hooks/useInputControl';
import { useLessonRuntime } from '../hooks/useLessonRuntime';
import { useThrottledDashboard } from '../hooks/useThrottledDashboard';
import { renderService } from '../renderService';

import { Dashboard } from './Dashboard';
import { useSafeGameInputs } from './game/useSafeGameInputs';
import { GameInfoPanel } from './GameInfoPanel';
import { LessonOverlay } from './LessonOverlay';

interface GameCanvasProps {
  level: LevelData;
  mode: GameCanvasMode;
  carConfig: CarConfig;
  activeLesson?: LessonDefinition;
  onExit?: () => void;
  onLessonFinish?: (lessonId: string, result: 'success' | 'failed') => void;
}

const GameCanvasContent: React.FC<GameCanvasProps> = (props) => {
  const { level, carConfig, activeLesson, onExit, onLessonFinish } = props;
  const { t } = useLanguage();

  const canvasRef = useRef<HTMLCanvasElement>(null);
  const setGameStateRef = useGameLoopSetter();
  const { inputsRef, consumeTriggers } = useInputControl();
  const [message, setMessage] = useState<string>('');
  const lessonStatusRef = useRef<string>('idle');

  useCanvasResize(canvasRef);
  const { fpsRef, updateFps } = useFpsCounter();
  const { dashboardState, updateDashboard } = useThrottledDashboard(level);

  const { getInputs, consumeTriggersSafe } = useSafeGameInputs({
    activeLesson: !!activeLesson,
    lessonStatusRef,
    inputsRef,
    consumeTriggers,
  });

  const showMessage = useCallback(
    (msgKey: string) => {
      setMessage(t(msgKey));
      setTimeout(() => setMessage(''), TIMING_CONSTANTS.MESSAGE_DISPLAY_DURATION);
    },
    [t]
  );

  const { gameLoopRef } = useGameLoop({
    level,
    carConfig,
    getInputs,
    getTriggers: consumeTriggersSafe,
    callbacks: {
      onTick: (newState) => {
        setGameStateRef(newState);
        renderService.render(newState, carConfig, level.objects);
        updateFps();
        updateDashboard(newState, gameLoopRef.current);
      },
      onMessage: showMessage,
    },
  });

  const { lessonState, lessonStatus, activeHint, retry } = useLessonRuntime({
    activeLesson,
    gameLoopRef,
    startPos: level.startPos,
    startHeading: level.startHeading,
    onLessonFinish,
  });

  useEffect(() => {
    lessonStatusRef.current = lessonStatus;
  }, [lessonStatus]);

  return (
    <div className="relative w-full h-full bg-slate-50 dark:bg-[#0f172a] overflow-hidden cursor-crosshair">
      <canvas ref={canvasRef} className="block touch-none" />
      <GameInfoPanel
        level={level}
        activeLesson={activeLesson}
        dashboardState={dashboardState}
        fpsRef={fpsRef}
        message={message}
      />
      {activeLesson && lessonState && (
        <LessonOverlay
          lesson={activeLesson}
          state={lessonState}
          activeHint={activeHint}
          onRetry={retry}
          onExit={() => onExit && onExit()}
        />
      )}
      <Dashboard state={dashboardState} config={carConfig} />
    </div>
  );
};

export const GameCanvas: React.FC<GameCanvasProps> = (props) => (
  <GameLoopProvider>
    <GameCanvasContent {...props} />
  </GameLoopProvider>
);
