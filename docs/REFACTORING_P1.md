# P1 级重构技术文档

> 文档版本：1.0
> 创建日期：2024-12-08
> 优先级：P1（中等优先级）
> 预估影响范围：中等

---

## 目录

1. [概述](#概述)
2. [P1-1: App.tsx God Component 拆分](#p1-1-apptsx-god-component-拆分)
3. [P1-2: GameCanvas 职责分离](#p1-2-gamecanvas-职责分离)
4. [P1-3: 长函数拆分](#p1-3-长函数拆分)
5. [P1-4: 魔法数字提取](#p1-4-魔法数字提取)
6. [P1-5: 复杂条件表达式简化](#p1-5-复杂条件表达式简化)
7. [P1-6: any 类型消除](#p1-6-any-类型消除)
8. [P1-7: 不安全类型断言修复](#p1-7-不安全类型断言修复)
9. [P1-8: 重复类型定义合并](#p1-8-重复类型定义合并)
10. [执行计划](#执行计划)
11. [验收标准](#验收标准)

---

## 概述

本文档详细描述 P1 级别代码问题的重构方案。P1 问题主要影响代码的**可维护性**和**可读性**，虽然不会立即导致 bug，但会增加未来开发和维护的成本。

### 问题分类

| 编号 | 问题 | 类型 | 影响 |
|------|------|------|------|
| P1-1 | App.tsx God Component | 架构 | 可维护性、可测试性 |
| P1-2 | GameCanvas 职责混杂 | 架构 | 可维护性 |
| P1-3 | 长函数 (5+ 处) | 代码质量 | 可读性、可维护性 |
| P1-4 | 魔法数字 (25+ 处) | 代码质量 | 可配置性、可理解性 |
| P1-5 | 复杂条件表达式 | 代码质量 | 可读性 |
| P1-6 | any 类型 (15 处) | 类型安全 | 类型安全性 |
| P1-7 | 不安全类型断言 | 类型安全 | 类型安全性 |
| P1-8 | 重复类型定义 | 代码质量 | DRY 原则 |

---

## P1-1: App.tsx God Component 拆分

### 问题描述

**文件位置**: `src/app/App.tsx`
**当前行数**: 345 行
**问题**: 组件承担了过多职责，包含 9 个 useState 和 8+ 个业务逻辑函数

### 当前状态分析

```typescript
// src/app/App.tsx:18-31 - 状态定义过多
const AppContent: React.FC = () => {
  const [currentLevel, setCurrentLevel] = useState<LevelData>(LEVELS[0]);
  const [gameMode, setGameMode] = useState<AppGameMode>(GameMode.LEVELS);
  const [carConfig, setCarConfig] = useState<CarConfig>(DEFAULT_CAR_CONFIG);
  const [activeLesson, setActiveLesson] = useState<LessonDefinition | undefined>(undefined);
  const [isMenuOpen, setIsMenuOpen] = useState(true);
  const [showTests, setShowTests] = useState(false);
  const [showControls, setShowControls] = useState(false);
  const [progress, setProgress] = useState<GameProgress>(() => loadProgress());
  // ... 9个状态变量
};
```

### 重构方案

#### 步骤 1: 创建 useGameState Hook

**新建文件**: `src/app/hooks/useGameState.ts`

```typescript
import { useState, useCallback } from 'react';
import { LevelData, GameMode, AppGameMode } from '../../game/types';
import { CarConfig } from '../../config/types';
import { LessonDefinition } from '../../game/lessonTypes';
import { LEVELS } from '../../config/levels';
import { DEFAULT_CAR_CONFIG } from '../../config/cars';
import { loadProgress, saveProgress, updateProgress, GameProgress } from '../../game/progress';

export interface GameState {
    currentLevel: LevelData;
    gameMode: AppGameMode;
    carConfig: CarConfig;
    activeLesson: LessonDefinition | undefined;
    progress: GameProgress;
}

export interface GameStateActions {
    setCurrentLevel: (level: LevelData) => void;
    setGameMode: (mode: AppGameMode) => void;
    setCarConfig: (config: CarConfig) => void;
    enterSandbox: () => void;
    startLesson: (lesson: LessonDefinition) => void;
    exitLesson: () => void;
    handleLessonFinish: (lessonId: string, result: 'success' | 'failed') => void;
}

export function useGameState(): [GameState, GameStateActions] {
    const [currentLevel, setCurrentLevel] = useState<LevelData>(LEVELS[0]);
    const [gameMode, setGameMode] = useState<AppGameMode>(GameMode.LEVELS);
    const [carConfig, setCarConfig] = useState<CarConfig>(DEFAULT_CAR_CONFIG);
    const [activeLesson, setActiveLesson] = useState<LessonDefinition | undefined>(undefined);
    const [progress, setProgress] = useState<GameProgress>(() => loadProgress());

    const enterSandbox = useCallback(() => {
        setGameMode(GameMode.SANDBOX);
        setActiveLesson(undefined);
    }, []);

    const startLesson = useCallback((lesson: LessonDefinition) => {
        const status = progress[lesson.id]?.status || 'LOCKED';
        if (status === 'LOCKED') return;

        const targetLevel = LEVELS.find(l => l.id === lesson.levelId);
        if (targetLevel) {
            setCurrentLevel(targetLevel);
            setActiveLesson(lesson);
            setGameMode('LESSON');
        } else {
            console.error(`Level ${lesson.levelId} not found for lesson ${lesson.id}`);
        }
    }, [progress]);

    const exitLesson = useCallback(() => {
        setActiveLesson(undefined);
        setGameMode(GameMode.LEVELS);
    }, []);

    const handleLessonFinish = useCallback((lessonId: string, result: 'success' | 'failed') => {
        if (result === 'success') {
            const newProgress = updateProgress(progress, lessonId, result);
            setProgress(newProgress);
            saveProgress(newProgress);
        }
    }, [progress]);

    const state: GameState = {
        currentLevel,
        gameMode,
        carConfig,
        activeLesson,
        progress
    };

    const actions: GameStateActions = {
        setCurrentLevel,
        setGameMode,
        setCarConfig,
        enterSandbox,
        startLesson,
        exitLesson,
        handleLessonFinish
    };

    return [state, actions];
}
```

#### 步骤 2: 创建 useMenuState Hook

**新建文件**: `src/app/hooks/useMenuState.ts`

```typescript
import { useState, useCallback } from 'react';

export interface MenuState {
    isMenuOpen: boolean;
    showTests: boolean;
    showControls: boolean;
}

export interface MenuActions {
    openMenu: () => void;
    closeMenu: () => void;
    openTests: () => void;
    closeTests: () => void;
    openControls: () => void;
    closeControls: () => void;
}

export function useMenuState(initialMenuOpen = true): [MenuState, MenuActions] {
    const [isMenuOpen, setIsMenuOpen] = useState(initialMenuOpen);
    const [showTests, setShowTests] = useState(false);
    const [showControls, setShowControls] = useState(false);

    const openMenu = useCallback(() => setIsMenuOpen(true), []);
    const closeMenu = useCallback(() => setIsMenuOpen(false), []);

    const openTests = useCallback(() => {
        setShowTests(true);
        setIsMenuOpen(false);
    }, []);
    const closeTests = useCallback(() => setShowTests(false), []);

    const openControls = useCallback(() => {
        setShowControls(true);
        setIsMenuOpen(false);
    }, []);
    const closeControls = useCallback(() => setShowControls(false), []);

    return [
        { isMenuOpen, showTests, showControls },
        { openMenu, closeMenu, openTests, closeTests, openControls, closeControls }
    ];
}
```

#### 步骤 3: 提取 MainMenu 组件

**新建文件**: `src/app/components/MainMenu.tsx`

```typescript
import React from 'react';
import { useLanguage } from '../contexts/LanguageContext';
import { GameProgress, LessonStatus } from '../../game/progress';
import { LessonDefinition, CourseCategory } from '../../game/lessonTypes';
import { ALL_COURSES } from '../../config/courses';
import { GameMode, AppGameMode } from '../../game/types';

interface MainMenuProps {
    gameMode: AppGameMode;
    activeLesson: LessonDefinition | undefined;
    progress: GameProgress;
    onClose: () => void;
    onEnterSandbox: () => void;
    onStartLesson: (lesson: LessonDefinition) => void;
    onOpenControls: () => void;
    onOpenTests: () => void;
}

export const MainMenu: React.FC<MainMenuProps> = ({
    gameMode,
    activeLesson,
    progress,
    onClose,
    onEnterSandbox,
    onStartLesson,
    onOpenControls,
    onOpenTests
}) => {
    const { t } = useLanguage();

    const getLessonStatusIcon = (status: LessonStatus) => {
        if (status === 'LOCKED') return <span className="text-slate-400">🔒</span>;
        if (status === 'COMPLETED') return <span className="text-green-500 font-bold">✓</span>;
        return null;
    };

    return (
        <div className="fixed inset-0 z-50 bg-slate-200/50 dark:bg-slate-900/95 backdrop-blur-sm flex items-center justify-center p-8">
            <div className="max-w-5xl w-full bg-white dark:bg-slate-900 p-8 rounded-2xl border border-slate-200 dark:border-slate-700 shadow-2xl overflow-y-auto max-h-[90vh]">
                {/* Header */}
                <MenuHeader onClose={onClose} />

                {/* Course Sections */}
                <CourseSections
                    progress={progress}
                    activeLesson={activeLesson}
                    gameMode={gameMode}
                    onStartLesson={onStartLesson}
                    getLessonStatusIcon={getLessonStatusIcon}
                />

                {/* Free Practice Section */}
                <FreePracticeSection
                    gameMode={gameMode}
                    onEnterSandbox={onEnterSandbox}
                />

                {/* Utility Cards */}
                <UtilityCards
                    onOpenControls={onOpenControls}
                    onOpenTests={onOpenTests}
                />

                {/* Help Section */}
                <HelpSection />
            </div>
        </div>
    );
};

// 子组件可以进一步拆分到单独文件...
const MenuHeader: React.FC<{ onClose: () => void }> = ({ onClose }) => {
    const { t } = useLanguage();
    return (
        <div className="flex justify-between items-end mb-8 border-b border-slate-200 dark:border-slate-700 pb-4">
            <div>
                <h2 className="text-3xl font-bold text-slate-900 dark:text-white mb-2">{t('menu.title')}</h2>
                <p className="text-slate-500 dark:text-slate-400">{t('menu.desc')}</p>
            </div>
            <button onClick={onClose} className="text-slate-400 hover:text-slate-900 dark:hover:text-white transition-colors">
                {t('menu.close')}
            </button>
        </div>
    );
};

// ... 其他子组件定义
```

#### 步骤 4: 重构后的 App.tsx

```typescript
import React from 'react';
import { GameCanvas } from './components/GameCanvas';
import { SandboxControls } from './components/SandboxControls';
import { UnitTests } from './components/UnitTests';
import { ControlsSettings } from './components/ControlsSettings';
import { MainMenu } from './components/MainMenu';
import { TopNavBar } from './components/TopNavBar';
import { useGameState } from './hooks/useGameState';
import { useMenuState } from './hooks/useMenuState';
import { ControlsProvider } from './contexts/ControlsContext';
import { GameMode } from '../game/types';

const AppContent: React.FC = () => {
    const [gameState, gameActions] = useGameState();
    const [menuState, menuActions] = useMenuState(true);

    const handleStartLesson = (lesson: LessonDefinition) => {
        gameActions.startLesson(lesson);
        menuActions.closeMenu();
    };

    const handleEnterSandbox = () => {
        gameActions.enterSandbox();
        menuActions.closeMenu();
    };

    const handleExitLesson = () => {
        gameActions.exitLesson();
        menuActions.openMenu();
    };

    return (
        <div className="w-screen h-screen overflow-hidden bg-slate-50 dark:bg-slate-900 font-sans text-slate-800 dark:text-slate-200 relative transition-colors duration-300">
            <TopNavBar
                gameMode={gameState.gameMode}
                activeLesson={gameState.activeLesson}
                currentLevel={gameState.currentLevel}
                onMenuOpen={menuActions.openMenu}
            />

            {menuState.isMenuOpen && (
                <MainMenu
                    gameMode={gameState.gameMode}
                    activeLesson={gameState.activeLesson}
                    progress={gameState.progress}
                    onClose={menuActions.closeMenu}
                    onEnterSandbox={handleEnterSandbox}
                    onStartLesson={handleStartLesson}
                    onOpenControls={menuActions.openControls}
                    onOpenTests={menuActions.openTests}
                />
            )}

            {menuState.showTests && <UnitTests onClose={menuActions.closeTests} />}
            {menuState.showControls && <ControlsSettings onClose={menuActions.closeControls} />}

            <div className="w-full h-full pt-16 relative">
                <GameCanvas
                    key={`${gameState.currentLevel.id}-${gameState.gameMode}`}
                    level={gameState.currentLevel}
                    mode={gameState.gameMode}
                    carConfig={gameState.carConfig}
                    activeLesson={gameState.activeLesson}
                    onExit={handleExitLesson}
                    onLessonFinish={gameActions.handleLessonFinish}
                />

                {gameState.gameMode === GameMode.SANDBOX && (
                    <SandboxControls
                        config={gameState.carConfig}
                        onUpdate={gameActions.setCarConfig}
                    />
                )}
            </div>
        </div>
    );
};

const App: React.FC = () => (
    <ControlsProvider>
        <AppContent />
    </ControlsProvider>
);

export default App;
```

### 文件变更清单

| 操作 | 文件路径 |
|------|----------|
| 新建 | `src/app/hooks/useGameState.ts` |
| 新建 | `src/app/hooks/useMenuState.ts` |
| 新建 | `src/app/components/MainMenu.tsx` |
| 新建 | `src/app/components/TopNavBar.tsx` |
| 修改 | `src/app/App.tsx` |

### 预期效果

- App.tsx 从 345 行降至约 80 行
- 状态管理逻辑可独立测试
- 菜单组件可复用

---

## P1-2: GameCanvas 职责分离

### 问题描述

**文件位置**: `src/app/components/GameCanvas.tsx`
**当前行数**: 269 行
**问题**: 混合了 GameLoop 初始化、LessonRuntime 管理、UI 更新逻辑

### 当前状态分析

```typescript
// src/app/components/GameCanvas.tsx:99-181
// useEffect 内包含了太多职责:
// 1. GameLoop 创建和配置
// 2. LessonRuntime 绑定
// 3. 回调函数定义
// 4. 状态同步
useEffect(() => {
    setGameStateRef(initialState);

    const loop = new GameLoop(initialState, {
        getLevel: () => level,
        getConfig: () => carConfig,
        getInputs: () => { /* 复杂逻辑 */ },
        getTriggers: () => { /* 复杂逻辑 */ },
        callbacks: {
            onTick: (newState) => { /* 30+ 行逻辑 */ },
            onMessage: (msgKey) => { /* 消息处理 */ }
        }
    });

    if (activeLesson) { /* Lesson 初始化 */ }

    gameLoopRef.current = loop;
    loop.start();

    return () => { /* 清理逻辑 */ };
}, [level, carConfig, activeLesson]);
```

### 重构方案

#### 步骤 1: 创建 useGameLoop Hook

**新建文件**: `src/app/hooks/useGameLoop.ts`

```typescript
import { useRef, useEffect, useCallback } from 'react';
import { PhysicsState, InputState } from '../../physics/types';
import { CarConfig } from '../../config/types';
import { LevelData } from '../../game/types';
import { GameLoop } from '../../game/GameLoop';
import { createInitialState } from '../../physics/factory';
import { TriggerState } from '../../game/systems/InputSystem';

export interface GameLoopCallbacks {
    onTick: (state: PhysicsState) => void;
    onMessage: (msgKey: string) => void;
}

export interface UseGameLoopOptions {
    level: LevelData;
    carConfig: CarConfig;
    getInputs: () => InputState;
    getTriggers: () => TriggerState;
    callbacks: GameLoopCallbacks;
}

export interface UseGameLoopResult {
    gameLoopRef: React.MutableRefObject<GameLoop | null>;
    initialState: PhysicsState;
    reset: (state: PhysicsState) => void;
}

export function useGameLoop(options: UseGameLoopOptions): UseGameLoopResult {
    const { level, carConfig, getInputs, getTriggers, callbacks } = options;

    const gameLoopRef = useRef<GameLoop | null>(null);
    const initialState = createInitialState(level.startPos, level.startHeading);

    useEffect(() => {
        const loop = new GameLoop(initialState, {
            getLevel: () => level,
            getConfig: () => carConfig,
            getInputs,
            getTriggers,
            callbacks: {
                onTick: callbacks.onTick,
                onMessage: callbacks.onMessage
            }
        });

        gameLoopRef.current = loop;
        loop.start();

        return () => {
            loop.stop();
        };
    }, [level, carConfig]);

    const reset = useCallback((state: PhysicsState) => {
        gameLoopRef.current?.reset(state);
    }, []);

    return { gameLoopRef, initialState, reset };
}
```

#### 步骤 2: 创建 useLessonRuntime Hook

**新建文件**: `src/app/hooks/useLessonRuntime.ts`

```typescript
import { useRef, useState, useCallback, useEffect } from 'react';
import { LessonDefinition, LessonResult } from '../../game/lessonTypes';
import { LessonRuntime, LessonRuntimeState, LessonStatus } from '../../game/lessonRuntime';
import { GameLoop } from '../../game/GameLoop';
import { PhysicsState } from '../../physics/types';
import { createInitialState } from '../../physics/factory';
import { Vector2 } from '../../physics/types';

export interface UseLessonRuntimeOptions {
    activeLesson: LessonDefinition | undefined;
    gameLoopRef: React.MutableRefObject<GameLoop | null>;
    startPos: Vector2;
    startHeading: number;
    onLessonFinish?: (lessonId: string, result: 'success' | 'failed') => void;
}

export interface UseLessonRuntimeResult {
    lessonState: LessonRuntimeState | null;
    lessonStatus: LessonStatus;
    activeHint: string | null;
    retry: () => void;
}

export function useLessonRuntime(options: UseLessonRuntimeOptions): UseLessonRuntimeResult {
    const { activeLesson, gameLoopRef, startPos, startHeading, onLessonFinish } = options;

    const [lessonState, setLessonState] = useState<LessonRuntimeState | null>(null);
    const [lessonStatus, setLessonStatus] = useState<LessonStatus>('idle');
    const [activeHint, setActiveHint] = useState<string | null>(null);
    const hintTimeoutRef = useRef<number | undefined>(undefined);

    const showHint = useCallback((msgKey: string) => {
        setActiveHint(msgKey);
        if (hintTimeoutRef.current) clearTimeout(hintTimeoutRef.current);
        hintTimeoutRef.current = window.setTimeout(() => {
            setActiveHint(null);
        }, 4000);
    }, []);

    const createRuntime = useCallback((def: LessonDefinition) => {
        return new LessonRuntime(def, {
            onLessonSuccess: () => {
                setLessonStatus('success');
                onLessonFinish?.(def.id, 'success');
            },
            onLessonFailed: () => {
                setLessonStatus('failed');
                onLessonFinish?.(def.id, 'failed');
            },
            onObjectiveCompleted: () => {},
            onHintTriggered: showHint
        });
    }, [onLessonFinish, showHint]);

    const retry = useCallback(() => {
        if (!gameLoopRef.current || !activeLesson) return;

        const freshState = createInitialState(startPos, startHeading);
        gameLoopRef.current.reset(freshState);

        const runtime = createRuntime(activeLesson);
        gameLoopRef.current.attachLessonRuntime(runtime);
        runtime.start();

        setLessonState(runtime.getState());
        setLessonStatus('running');
        setActiveHint(null);
    }, [activeLesson, gameLoopRef, startPos, startHeading, createRuntime]);

    // Initialize lesson when activeLesson changes
    useEffect(() => {
        if (!activeLesson || !gameLoopRef.current) {
            setLessonStatus('idle');
            return;
        }

        const runtime = createRuntime(activeLesson);
        gameLoopRef.current.attachLessonRuntime(runtime);
        runtime.start();

        setLessonState(runtime.getState());
        setLessonStatus('running');
        setActiveHint(null);

        return () => {
            if (hintTimeoutRef.current) clearTimeout(hintTimeoutRef.current);
        };
    }, [activeLesson, createRuntime]);

    return { lessonState, lessonStatus, activeHint, retry };
}
```

#### 步骤 3: 创建 useCanvasResize Hook

**新建文件**: `src/app/hooks/useCanvasResize.ts`

```typescript
import { useEffect, RefObject } from 'react';
import { renderService } from '../renderService';

export function useCanvasResize(canvasRef: RefObject<HTMLCanvasElement>) {
    useEffect(() => {
        const handleResize = () => {
            if (!canvasRef.current) return;

            const canvas = canvasRef.current;
            const dpr = window.devicePixelRatio || 1;
            const logicalWidth = window.innerWidth;
            const logicalHeight = window.innerHeight;

            canvas.width = logicalWidth * dpr;
            canvas.height = logicalHeight * dpr;
            canvas.style.width = `${logicalWidth}px`;
            canvas.style.height = `${logicalHeight}px`;

            const ctx = canvas.getContext('2d');
            if (ctx) {
                ctx.setTransform(1, 0, 0, 1, 0, 0);
                ctx.scale(dpr, dpr);
                renderService.setContext(ctx, logicalWidth, logicalHeight);
            }
        };

        window.addEventListener('resize', handleResize);
        handleResize();

        return () => window.removeEventListener('resize', handleResize);
    }, [canvasRef]);
}
```

#### 步骤 4: 重构后的 GameCanvas.tsx

```typescript
import React, { useRef, useState, useCallback } from 'react';
import { PhysicsState } from '../../physics/types';
import { CarConfig } from '../../config/types';
import { LevelData, GameCanvasMode } from '../../game/types';
import { LessonDefinition } from '../../game/lessonTypes';
import { renderService } from '../renderService';
import { Dashboard } from './Dashboard';
import { useInputControl } from '../hooks/useInputControl';
import { useGameLoop } from '../hooks/useGameLoop';
import { useLessonRuntime } from '../hooks/useLessonRuntime';
import { useCanvasResize } from '../hooks/useCanvasResize';
import { useFpsCounter } from '../hooks/useFpsCounter';
import { useThrottledDashboard } from '../hooks/useThrottledDashboard';
import { GameLoopProvider, useGameLoopSetter } from '../contexts/GameLoopContext';
import { getSafetyInputs } from '../../game/systems/InputSystem';
import { LessonOverlay } from './LessonOverlay';
import { GameInfoPanel } from './GameInfoPanel';

interface GameCanvasProps {
    level: LevelData;
    mode: GameCanvasMode;
    carConfig: CarConfig;
    activeLesson?: LessonDefinition;
    onExit?: () => void;
    onLessonFinish?: (lessonId: string, result: 'success' | 'failed') => void;
}

const GameCanvasContent: React.FC<GameCanvasProps> = (props) => {
    const { level, mode, carConfig, activeLesson, onExit, onLessonFinish } = props;

    const canvasRef = useRef<HTMLCanvasElement>(null);
    const setGameStateRef = useGameLoopSetter();
    const { inputsRef, consumeTriggers } = useInputControl();

    // Custom Hooks
    useCanvasResize(canvasRef);
    const { fpsRef, updateFps } = useFpsCounter();
    const { dashboardState, updateDashboard } = useThrottledDashboard(level);

    const getInputs = useCallback(() => {
        if (activeLesson && (lessonStatus === 'success' || lessonStatus === 'failed')) {
            return getSafetyInputs();
        }
        return inputsRef.current;
    }, [activeLesson, inputsRef]);

    const { gameLoopRef, initialState } = useGameLoop({
        level,
        carConfig,
        getInputs,
        getTriggers: consumeTriggers,
        callbacks: {
            onTick: (newState) => {
                setGameStateRef(newState);
                renderService.render(newState, carConfig, level.objects);
                updateFps();
                updateDashboard(newState, gameLoopRef.current);
            },
            onMessage: (msgKey) => setMessage(t(msgKey))
        }
    });

    const { lessonState, lessonStatus, activeHint, retry } = useLessonRuntime({
        activeLesson,
        gameLoopRef,
        startPos: level.startPos,
        startHeading: level.startHeading,
        onLessonFinish
    });

    return (
        <div className="relative w-full h-full bg-slate-50 dark:bg-[#0f172a] overflow-hidden cursor-crosshair">
            <canvas ref={canvasRef} className="block touch-none" />

            <GameInfoPanel
                level={level}
                activeLesson={activeLesson}
                dashboardState={dashboardState}
                fpsRef={fpsRef}
            />

            {activeLesson && lessonState && (
                <LessonOverlay
                    lesson={activeLesson}
                    state={lessonState}
                    activeHint={activeHint}
                    onRetry={retry}
                    onExit={onExit}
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
```

### 文件变更清单

| 操作 | 文件路径 |
|------|----------|
| 新建 | `src/app/hooks/useGameLoop.ts` |
| 新建 | `src/app/hooks/useLessonRuntime.ts` |
| 新建 | `src/app/hooks/useCanvasResize.ts` |
| 新建 | `src/app/hooks/useFpsCounter.ts` |
| 新建 | `src/app/hooks/useThrottledDashboard.ts` |
| 新建 | `src/app/components/GameInfoPanel.tsx` |
| 修改 | `src/app/components/GameCanvas.tsx` |

---

## P1-3: 长函数拆分

### 问题描述

以下函数超过 100 行，需要拆分：

| 文件 | 函数 | 当前行数 |
|------|------|----------|
| `physics/chassis.ts` | `updateChassisDynamics` | ~80 行 (已较好拆分) |
| `physics/powertrain.ts` | `updatePowertrain` | ~105 行 |
| `physics/inputSystem.ts` | `processInputs` | ~155 行 |
| `game/systems/PhysicsSystem.ts` | `handleVehicleLogic` | ~80 行 |

### 重构方案: processInputs 拆分

**文件位置**: `src/physics/inputSystem.ts`

#### 当前状态

```typescript
// src/physics/inputSystem.ts:54-210
export const processInputs = (
    currentState: PhysicsState,
    config: ControlsConfig,
    maxSteeringWheelAngle: number,
    inputs: InputState,
    dt: number,
    currentSpeed: number
): PhysicsState => {
    // 155 行混合逻辑
};
```

#### 重构后

```typescript
// --- 子函数定义 ---

interface VirtualPedalUpdate {
    virtualThrottle: number;
    virtualBrake: number;
    virtualClutch: number;
    virtualSteering: number;
}

const updateVirtualPedals = (
    state: PhysicsState,
    inputs: InputState,
    dt: number
): VirtualPedalUpdate => {
    return {
        virtualThrottle: updateVirtualPedal(
            state.virtualThrottle ?? 0,
            inputs.throttleInc,
            inputs.throttleDec,
            inputs.setVirtualThrottleFull,
            inputs.setVirtualThrottleZero,
            dt
        ),
        virtualBrake: updateVirtualPedal(
            state.virtualBrake ?? 0,
            inputs.brakeInc,
            inputs.brakeDec,
            inputs.setVirtualBrakeFull,
            inputs.setVirtualBrakeZero,
            dt
        ),
        virtualClutch: updateVirtualPedal(
            state.virtualClutch ?? 0,
            inputs.clutchInc,
            inputs.clutchDec,
            inputs.setVirtualClutchFull,
            inputs.setVirtualClutchZero,
            dt
        ),
        virtualSteering: (inputs.left || inputs.right)
            ? 0
            : updateVirtualSteering(
                state.virtualSteering ?? 0,
                inputs.steerLeftInc,
                inputs.steerRightInc,
                inputs.setVirtualSteeringLeftFull,
                inputs.setVirtualSteeringRightFull,
                dt
            )
    };
};

interface ResolvedInputs {
    throttleTarget: number;
    brakeTarget: number;
    clutchTarget: number;
    resetVirtualThrottle: boolean;
}

const resolveInputTargets = (
    inputs: InputState,
    virtuals: VirtualPedalUpdate
): ResolvedInputs => {
    // Throttle
    let throttleTarget = 0.0;
    let resetVirtualThrottle = false;

    if (inputs.throttleAnalog !== undefined) {
        throttleTarget = clamp(inputs.throttleAnalog, 0, 1);
    } else if (inputs.throttle) {
        throttleTarget = 1.0;
        resetVirtualThrottle = true;
    } else {
        throttleTarget = virtuals.virtualThrottle;
    }

    // Brake
    let brakeTarget = 0.0;
    if (inputs.brakeAnalog !== undefined) {
        brakeTarget = clamp(inputs.brakeAnalog, 0, 1);
    } else if (inputs.brake) {
        brakeTarget = 1.0;
    } else {
        brakeTarget = virtuals.virtualBrake;
    }

    // Clutch
    let clutchTarget = 0.0;
    if (inputs.clutchAnalog !== undefined) {
        clutchTarget = clamp(inputs.clutchAnalog, 0, 1);
    } else if (inputs.clutch) {
        clutchTarget = 1.0;
    } else {
        clutchTarget = virtuals.virtualClutch;
    }

    return { throttleTarget, brakeTarget, clutchTarget, resetVirtualThrottle };
};

const processHandbrake = (
    state: PhysicsState,
    inputs: InputState,
    config: ControlsConfig,
    dt: number
): { handbrakeInput: number; handbrakePulled: boolean } => {
    if (config.handbrakeMode === 'RATCHET') {
        let handbrakePulled = state.handbrakePulled;
        if (inputs.toggleHandbrake) {
            handbrakePulled = !handbrakePulled;
        }
        const ratchetTarget = handbrakePulled ? 1.0 : 0.0;
        const speed = config.handbrakeRatchetSpeed || 3.0;
        const handbrakeInput = moveTowards(state.handbrakeInput, ratchetTarget, speed * dt);
        return { handbrakeInput, handbrakePulled };
    } else {
        let handbrakeTarget = 0.0;
        if (inputs.handbrakeAnalog !== undefined) {
            handbrakeTarget = clamp(inputs.handbrakeAnalog, 0, 1);
        } else {
            handbrakeTarget = inputs.handbrake ? 1.0 : 0.0;
        }
        const handbrakeTau = config.handbrakeTau ?? config.brakeTau;
        const handbrakeInput = exponentialDecay(state.handbrakeInput, handbrakeTarget, handbrakeTau, dt);
        return { handbrakeInput, handbrakePulled: handbrakeInput > 0.1 };
    }
};

const processSteering = (
    state: PhysicsState,
    inputs: InputState,
    config: ControlsConfig,
    maxSteeringWheelAngle: number,
    currentSpeed: number,
    virtualSteering: number,
    dt: number
): number => {
    const absSpeed = Math.abs(currentSpeed);
    const steeringTable = config.steeringCurve.map(p => ({ x: p.speed, y: p.tau }));
    const currentSteerTau = interpolateTable(steeringTable, absSpeed);

    let steerTarget = 0;
    if (inputs.steeringAnalog !== undefined) {
        steerTarget = clamp(inputs.steeringAnalog, -1, 1);
    } else {
        if (inputs.left) steerTarget -= 1.0;
        if (inputs.right) steerTarget += 1.0;
        if (!inputs.left && !inputs.right) {
            steerTarget = virtualSteering;
        }
    }

    const effectiveTau = steerTarget === 0 ? config.steeringReturnTau : currentSteerTau;
    const targetAngle = steerTarget * maxSteeringWheelAngle;

    return exponentialDecay(state.steeringWheelAngle, targetAngle, effectiveTau, dt);
};

// --- 主函数重构 ---

export const processInputs = (
    currentState: PhysicsState,
    config: ControlsConfig,
    maxSteeringWheelAngle: number,
    inputs: InputState,
    dt: number,
    currentSpeed: number
): PhysicsState => {
    // 1. Update Virtual Pedals
    const virtuals = updateVirtualPedals(currentState, inputs, dt);

    // 2. Resolve Input Targets
    const targets = resolveInputTargets(inputs, virtuals);

    // 3. Apply Smoothing
    const throttleInput = exponentialDecay(currentState.throttleInput, targets.throttleTarget, config.throttleTau, dt);
    const brakeInput = exponentialDecay(currentState.brakeInput, targets.brakeTarget, config.brakeTau, dt);
    const clutchPosition = exponentialDecay(currentState.clutchPosition, targets.clutchTarget, config.clutchTau, dt);

    // 4. Handbrake
    const handbrake = processHandbrake(currentState, inputs, config, dt);

    // 5. Steering
    const steeringWheelAngle = processSteering(
        currentState, inputs, config, maxSteeringWheelAngle, currentSpeed, virtuals.virtualSteering, dt
    );

    return {
        ...currentState,
        virtualThrottle: targets.resetVirtualThrottle ? 0 : virtuals.virtualThrottle,
        virtualBrake: virtuals.virtualBrake,
        virtualClutch: virtuals.virtualClutch,
        virtualSteering: virtuals.virtualSteering,
        throttleInput,
        brakeInput,
        clutchPosition,
        handbrakeInput: handbrake.handbrakeInput,
        handbrakePulled: handbrake.handbrakePulled,
        steeringWheelAngle
    };
};
```

### 预期效果

- 主函数从 155 行降至约 40 行
- 各子函数职责单一，可独立测试
- 逻辑更清晰

---

## P1-4: 魔法数字提取

### 问题描述

代码中存在大量未命名的数字常量，降低了代码可读性和可配置性。

### 问题位置

| 文件 | 行号 | 魔法数字 | 含义 |
|------|------|----------|------|
| `physics/chassis.ts` | 42-43 | `100`, `weight` | 载荷下限/上限 |
| `physics/chassis.ts` | 60 | `10` | 制动力阈值 |
| `physics/chassis.ts` | 135 | `0.5` | 低速安全值 |
| `physics/chassis.ts` | 146 | `5` | 制动缩放速度系数 |
| `physics/powertrain.ts` | 34 | `0.9` | 离合器接合阈值 |
| `physics/powertrain.ts` | 80 | `5.0` | 最小离合器容量 |
| `physics/powertrain.ts` | 97 | `150` | RPM 差值阈值 |
| `physics/powertrain.ts` | 223, 234 | `300` | 熄火 RPM 阈值 |
| `physics/inputSystem.ts` | 14 | `2.0` | 虚拟踏板速率 |
| `game/lessonRuntime.ts` | 252-256 | `95, 85, 70, 60` | 评分等级阈值 |
| `app/components/Dashboard.tsx` | 29 | `500` | 熄火区域最大值 |

### 重构方案

#### 步骤 1: 创建物理常量文件

**新建文件**: `src/physics/constants.ts`

```typescript
/**
 * 物理引擎常量定义
 * 将魔法数字集中管理，提高可读性和可配置性
 */

// === 载荷计算 ===
export const PHYSICS_CONSTANTS = {
    /** 最小轴载荷 (N)，防止除零 */
    MIN_AXLE_LOAD: 100,

    /** 重力加速度 (m/s²) */
    GRAVITY: 9.81,
} as const;

// === 停车状态机 ===
export const STOPPING_CONSTANTS = {
    /** 判定为制动中的最小制动力 (Nm) */
    MIN_BRAKE_TORQUE_THRESHOLD: 10,
} as const;

// === 轮胎物理 ===
export const TIRE_CONSTANTS = {
    /** 低速时的安全速度值 (m/s)，防止除零 */
    LOW_SPEED_SAFE_VALUE: 0.5,

    /** 停车过程中制动力缩放的速度系数 */
    STOPPING_BRAKE_SCALE_FACTOR: 5,
} as const;

// === 离合器 ===
export const CLUTCH_CONSTANTS = {
    /** 离合器接合阈值 (0-1)，低于此值视为接合 */
    ENGAGEMENT_THRESHOLD: 0.9,

    /** 最小离合器传递容量 (Nm) */
    MIN_CAPACITY: 5.0,

    /** 锁定判定的最大 RPM 差值 */
    LOCK_RPM_DIFF_THRESHOLD: 150,
} as const;

// === 发动机 ===
export const ENGINE_CONSTANTS = {
    /** 熄火判定的 RPM 阈值 */
    STALL_RPM_THRESHOLD: 300,

    /** 高挡位怠速熄火的 RPM 比例 (相对于怠速) */
    HIGH_GEAR_IDLE_STALL_RATIO: 0.8,

    /** 高挡位判定的最小挡位 */
    HIGH_GEAR_THRESHOLD: 3,

    /** 倒挡冲击判定的最小速度 (m/s) */
    REVERSE_SHOCK_MIN_SPEED: 0.5,
} as const;

// === 输入处理 ===
export const INPUT_CONSTANTS = {
    /** 虚拟踏板每秒变化量 */
    VIRTUAL_PEDAL_RATE: 2.0,

    /** 默认手刹棘轮速度 */
    DEFAULT_HANDBRAKE_RATCHET_SPEED: 3.0,
} as const;
```

#### 步骤 2: 创建 UI 常量文件

**新建文件**: `src/app/constants.ts`

```typescript
/**
 * UI 和游戏逻辑常量
 */

// === 仪表盘 ===
export const DASHBOARD_CONSTANTS = {
    /** RPM 熄火危险区最大值 */
    STALL_ZONE_MAX_RPM: 500,

    /** 红线预警区间 (距红线 RPM) */
    REDLINE_WARNING_OFFSET: 500,

    /** RPM 表最大值向上取整的单位 */
    RPM_GAUGE_ROUND_UNIT: 1000,
} as const;

// === 评分系统 ===
export const SCORING_CONSTANTS = {
    /** S 级评分阈值 */
    GRADE_S_THRESHOLD: 95,

    /** A 级评分阈值 */
    GRADE_A_THRESHOLD: 85,

    /** B 级评分阈值 */
    GRADE_B_THRESHOLD: 70,

    /** C 级评分阈值 */
    GRADE_C_THRESHOLD: 60,
} as const;

// === 时间常量 ===
export const TIMING_CONSTANTS = {
    /** 提示显示时长 (ms) */
    HINT_DISPLAY_DURATION: 4000,

    /** UI 更新间隔 (ms) */
    UI_UPDATE_INTERVAL: 33,

    /** FPS 计算间隔 (ms) */
    FPS_CALC_INTERVAL: 500,

    /** 消息显示时长 (ms) */
    MESSAGE_DISPLAY_DURATION: 2000,
} as const;
```

#### 步骤 3: 更新引用

**修改文件**: `src/physics/chassis.ts`

```typescript
import { PHYSICS_CONSTANTS, STOPPING_CONSTANTS, TIRE_CONSTANTS } from './constants';

// Before:
// Fz_f: clamp(staticFzFront - dynamicLoad, 100, weight),

// After:
Fz_f: clamp(staticFzFront - dynamicLoad, PHYSICS_CONSTANTS.MIN_AXLE_LOAD, weight),
```

**修改文件**: `src/physics/powertrain.ts`

```typescript
import { CLUTCH_CONSTANTS, ENGINE_CONSTANTS } from './constants';

// Before:
// const isClutchEngaged = state.clutchPosition < 0.9;

// After:
const isClutchEngaged = state.clutchPosition < CLUTCH_CONSTANTS.ENGAGEMENT_THRESHOLD;
```

**修改文件**: `src/game/lessonRuntime.ts`

```typescript
import { SCORING_CONSTANTS } from '../app/constants';

// Before:
// if (score >= 95) grade = 'S';
// else if (score >= 85) grade = 'A';

// After:
const { GRADE_S_THRESHOLD, GRADE_A_THRESHOLD, GRADE_B_THRESHOLD, GRADE_C_THRESHOLD } = SCORING_CONSTANTS;

if (score >= GRADE_S_THRESHOLD) grade = 'S';
else if (score >= GRADE_A_THRESHOLD) grade = 'A';
else if (score >= GRADE_B_THRESHOLD) grade = 'B';
else if (score >= GRADE_C_THRESHOLD) grade = 'C';
else grade = 'D';
```

### 文件变更清单

| 操作 | 文件路径 |
|------|----------|
| 新建 | `src/physics/constants.ts` |
| 新建 | `src/app/constants.ts` |
| 修改 | `src/physics/chassis.ts` |
| 修改 | `src/physics/powertrain.ts` |
| 修改 | `src/physics/inputSystem.ts` |
| 修改 | `src/game/lessonRuntime.ts` |
| 修改 | `src/app/components/Dashboard.tsx` |

---

## P1-5: 复杂条件表达式简化

### 问题描述

代码中存在多层嵌套的条件表达式，降低了可读性。

### 重构方案

#### 示例 1: powertrain.ts 离合器状态判定

**位置**: `src/physics/powertrain.ts:80-106`

**当前状态**:
```typescript
if (gear === 0 || clutchCapacity < 5.0) {
    isLocked = false;
} else if (isLocked) {
    const torqueOverload = Math.abs(engineTorque) > clutchCapacity * (1.0 + h);
    let shouldAutoDisconnect = false;
    if (config.assists.automaticClutchOnStall) {
        const ratio = config.assists.automaticClutchRpmRatio ?? 0.6;
        if (rpm < idleRPM * ratio) {
            shouldAutoDisconnect = true;
        }
    }
    if (torqueOverload || shouldAutoDisconnect) isLocked = false;
} else {
    // ... 更多嵌套
}
```

**重构后**:
```typescript
// 提取条件判断为有意义的函数
const shouldForceUnlock = (gear: number, clutchCapacity: number): boolean => {
    return gear === 0 || clutchCapacity < CLUTCH_CONSTANTS.MIN_CAPACITY;
};

const shouldAutoDisconnect = (
    config: CarConfig,
    rpm: number,
    idleRPM: number
): boolean => {
    if (!config.assists.automaticClutchOnStall) return false;
    const ratio = config.assists.automaticClutchRpmRatio ?? 0.6;
    return rpm < idleRPM * ratio;
};

const shouldUnlockDueToOverload = (
    engineTorque: number,
    clutchCapacity: number,
    hysteresis: number
): boolean => {
    return Math.abs(engineTorque) > clutchCapacity * (1.0 + hysteresis);
};

const canLockClutch = (
    engineTorque: number,
    clutchCapacity: number,
    rpmDiff: number,
    rpm: number,
    idleRPM: number,
    isC1: boolean,
    hysteresis: number
): boolean => {
    const torqueOk = Math.abs(engineTorque) < clutchCapacity * (1.0 - hysteresis);
    const rpmDiffOk = Math.abs(rpmDiff) < CLUTCH_CONSTANTS.LOCK_RPM_DIFF_THRESHOLD;
    const rpmHealthy = rpm > idleRPM * 0.9;
    const canLock = isC1 ? true : rpmHealthy;
    return torqueOk && rpmDiffOk && canLock;
};

// 主逻辑清晰化
const determineClutchLockState = (/* params */): boolean => {
    if (shouldForceUnlock(gear, clutchCapacity)) {
        return false;
    }

    if (isLocked) {
        const overload = shouldUnlockDueToOverload(engineTorque, clutchCapacity, h);
        const autoDisconnect = shouldAutoDisconnect(config, rpm, idleRPM);
        return !(overload || autoDisconnect);
    }

    return canLockClutch(engineTorque, clutchCapacity, rpmDiff, rpm, idleRPM, isC1, h);
};
```

#### 示例 2: App.tsx 渲染条件

**位置**: `src/app/App.tsx:113-116`

**当前状态**:
```typescript
<div className="text-sm text-slate-500 dark:text-slate-400 font-mono">
    {gameMode === GameMode.SANDBOX ? t('app.mode.sandbox') :
     gameMode === 'LESSON' ? (activeLesson ? t(activeLesson.titleKey) : 'Lesson') :
     t(currentLevel.name)}
</div>
```

**重构后**:
```typescript
// 提取为工具函数
const getDisplayTitle = (
    gameMode: AppGameMode,
    activeLesson: LessonDefinition | undefined,
    currentLevel: LevelData,
    t: TranslateFunction
): string => {
    switch (gameMode) {
        case GameMode.SANDBOX:
            return t('app.mode.sandbox');
        case 'LESSON':
            return activeLesson ? t(activeLesson.titleKey) : 'Lesson';
        default:
            return t(currentLevel.name);
    }
};

// 使用
<div className="text-sm text-slate-500 dark:text-slate-400 font-mono">
    {getDisplayTitle(gameMode, activeLesson, currentLevel, t)}
</div>
```

---

## P1-6: any 类型消除

### 问题描述

**位置**: 15 处 `any` 类型使用

### 问题清单与修复方案

#### 1. tests/types.ts:24

**当前状态**:
```typescript
run: (ctx: any) => void;
```

**修复**:
```typescript
import { TestContext } from './context';
run: (ctx: TestContext) => void;
```

#### 2. tests/context.ts (多处)

**当前状态**:
```typescript
log(message: string, data?: Record<string, any>, l10n?: { key: string; params?: any }) {
assert(condition: boolean, message: string, data?: Record<string, any>, l10n?: { key: string; params?: any }) {
simulate(frames: number, inputs: any) {
```

**修复**:
```typescript
// 定义具体类型
interface LogData {
    [key: string]: string | number | boolean | null | undefined;
}

interface LocalizationParams {
    key: string;
    params?: Record<string, string | number>;
}

// 使用
log(message: string, data?: LogData, l10n?: LocalizationParams): void;
assert(condition: boolean, message: string, data?: LogData, l10n?: LocalizationParams): void;
simulate(frames: number, inputs: Partial<InputState>): void;
```

#### 3. game/lessonRuntime.ts (3处)

**当前状态**:
```typescript
meta?: any;
private failureReason?: { code: string; description?: string; meta?: any };
private failLesson(code: string, meta?: any) {
```

**修复**:
```typescript
// 定义失败元数据类型
interface FailureMetadata {
    score?: number;
    passingScore?: number;
    elapsedMs?: number;
    [key: string]: string | number | boolean | undefined;
}

// 使用
meta?: FailureMetadata;
private failureReason?: { code: string; description?: string; meta?: FailureMetadata };
private failLesson(code: string, meta?: FailureMetadata): void;
```

#### 4. tests/physicsTests.ts

**当前状态**:
```typescript
let logs: any[] = [];
} catch (e: any) {
```

**修复**:
```typescript
interface TestLog {
    message: string;
    data?: Record<string, unknown>;
}
let logs: TestLog[] = [];

// catch 块
} catch (e: unknown) {
    const error = e instanceof Error ? e : new Error(String(e));
    // 使用 error.message
}
```

#### 5. game/conditionEvaluator.ts

**当前状态**:
```typescript
type OpStrategy = (actual: any, cond: AtomicCondition) => boolean;
```

**修复**:
```typescript
type ConditionValue = number | string | boolean;
type OpStrategy = (actual: ConditionValue, cond: AtomicCondition) => boolean;
```

### 文件变更清单

| 文件路径 | any 数量 |
|----------|----------|
| `src/tests/types.ts` | 1 |
| `src/tests/context.ts` | 6 |
| `src/game/lessonRuntime.ts` | 3 |
| `src/tests/physicsTests.ts` | 3 |
| `src/game/conditionEvaluator.ts` | 1 |

---

## P1-7: 不安全类型断言修复

### 问题描述

代码中存在未经验证的类型断言，可能导致运行时错误。

### 典型案例与修复

#### 案例 1: Map.get 后直接使用

**位置**: `src/game/lessonRuntime.ts:150`

**当前状态**:
```typescript
const state = this.objectiveStates.get(obj.id)!;
```

**修复**:
```typescript
const state = this.objectiveStates.get(obj.id);
if (!state) {
    console.warn(`Objective state not found: ${obj.id}`);
    return;
}
```

#### 案例 2: 可选链后立即断言

**位置**: `src/app/components/GameCanvas.tsx:150`

**当前状态**:
```typescript
setLessonState({...gameLoopRef.current.getLessonRuntimeState()!});
```

**修复**:
```typescript
const runtimeState = gameLoopRef.current?.getLessonRuntimeState();
if (runtimeState) {
    setLessonState({...runtimeState});
}
```

---

## P1-8: 重复类型定义合并

### 问题描述

`LessonStatus` 类型在两个位置有不同定义：

1. `src/game/progress.ts:4`: `'LOCKED' | 'AVAILABLE' | 'COMPLETED'`
2. `src/game/lessonRuntime.ts:13`: `'idle' | 'running' | 'success' | 'failed'`

### 重构方案

这两个类型实际表示不同概念：
- `progress.ts` 中的是 **课程解锁状态**
- `lessonRuntime.ts` 中的是 **课程运行时状态**

#### 步骤 1: 重命名以消除歧义

**修改文件**: `src/game/progress.ts`

```typescript
// Before:
export type LessonStatus = 'LOCKED' | 'AVAILABLE' | 'COMPLETED';

// After:
export type LessonUnlockStatus = 'LOCKED' | 'AVAILABLE' | 'COMPLETED';
```

**修改文件**: `src/game/lessonRuntime.ts`

```typescript
// Before:
export type LessonStatus = 'idle' | 'running' | 'success' | 'failed';

// After:
export type LessonRuntimeStatus = 'idle' | 'running' | 'success' | 'failed';
```

#### 步骤 2: 更新所有引用

```bash
# 需要更新的文件
src/app/App.tsx
src/app/components/GameCanvas.tsx
```

### 文件变更清单

| 操作 | 文件路径 |
|------|----------|
| 修改 | `src/game/progress.ts` - 重命名为 `LessonUnlockStatus` |
| 修改 | `src/game/lessonRuntime.ts` - 重命名为 `LessonRuntimeStatus` |
| 修改 | `src/app/App.tsx` - 更新导入和使用 |
| 修改 | `src/app/components/GameCanvas.tsx` - 更新导入和使用 |

---

## 执行计划

### 阶段划分

| 阶段 | 问题 | 风险 | 建议顺序 |
|------|------|------|----------|
| 1 | P1-4 魔法数字 | 低 | 1️⃣ 首先执行，无破坏性 |
| 2 | P1-8 类型重命名 | 低 | 2️⃣ 简单重构，影响小 |
| 3 | P1-6 any 消除 | 中 | 3️⃣ 类型安全提升 |
| 4 | P1-7 类型断言 | 中 | 4️⃣ 配合 any 消除 |
| 5 | P1-3 长函数拆分 | 中 | 5️⃣ 需要测试验证 |
| 6 | P1-5 条件简化 | 中 | 6️⃣ 配合长函数拆分 |
| 7 | P1-2 GameCanvas | 高 | 7️⃣ 核心组件，谨慎重构 |
| 8 | P1-1 App.tsx | 高 | 8️⃣ 最后执行，影响最广 |

### 每阶段检查点

1. **代码编译通过**
2. **现有功能正常**（手动测试关键路径）
3. **Git 提交保存点**

---

## 验收标准

### P1-1 验收标准
- [ ] App.tsx 行数 < 100 行
- [ ] 至少 2 个自定义 Hook 提取
- [ ] MainMenu 组件独立
- [ ] 所有原有功能正常

### P1-2 验收标准
- [ ] GameCanvas.tsx 行数 < 100 行
- [ ] useGameLoop Hook 提取
- [ ] useLessonRuntime Hook 提取
- [ ] 游戏循环正常运行

### P1-3 验收标准
- [ ] 所有函数 < 80 行
- [ ] 子函数职责单一
- [ ] 物理模拟结果一致

### P1-4 验收标准
- [ ] 无裸露数字常量（允许 0, 1, -1 等明显值）
- [ ] 常量文件集中管理
- [ ] 常量有 JSDoc 注释

### P1-5 验收标准
- [ ] 无超过 3 层嵌套的条件
- [ ] 复杂条件抽取为命名函数
- [ ] 逻辑语义清晰

### P1-6 验收标准
- [ ] `grep ": any" src/` 返回 0 结果
- [ ] 所有类型显式声明

### P1-7 验收标准
- [ ] 无 `!` 非空断言（除确定安全的场景）
- [ ] `as` 类型断言有类型守卫保护

### P1-8 验收标准
- [ ] 无重复类型定义
- [ ] 类型名称无歧义

---

## 附录: 完整文件变更清单

| 操作 | 文件路径 |
|------|----------|
| 新建 | `src/app/hooks/useGameState.ts` |
| 新建 | `src/app/hooks/useMenuState.ts` |
| 新建 | `src/app/hooks/useGameLoop.ts` |
| 新建 | `src/app/hooks/useLessonRuntime.ts` |
| 新建 | `src/app/hooks/useCanvasResize.ts` |
| 新建 | `src/app/hooks/useFpsCounter.ts` |
| 新建 | `src/app/hooks/useThrottledDashboard.ts` |
| 新建 | `src/app/components/MainMenu.tsx` |
| 新建 | `src/app/components/TopNavBar.tsx` |
| 新建 | `src/app/components/GameInfoPanel.tsx` |
| 新建 | `src/physics/constants.ts` |
| 新建 | `src/app/constants.ts` |
| 修改 | `src/app/App.tsx` |
| 修改 | `src/app/components/GameCanvas.tsx` |
| 修改 | `src/app/components/Dashboard.tsx` |
| 修改 | `src/physics/chassis.ts` |
| 修改 | `src/physics/powertrain.ts` |
| 修改 | `src/physics/inputSystem.ts` |
| 修改 | `src/game/lessonRuntime.ts` |
| 修改 | `src/game/progress.ts` |
| 修改 | `src/game/conditionEvaluator.ts` |
| 修改 | `src/tests/types.ts` |
| 修改 | `src/tests/context.ts` |
| 修改 | `src/tests/physicsTests.ts` |

---

> **文档结束**
> 请根据执行计划分阶段进行重构，每阶段完成后进行验收测试。
