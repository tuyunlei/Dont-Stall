# P0 级重构技术方案

> **文档版本**: 1.0
> **创建日期**: 2024-12-08
> **状态**: 待评审
> **影响范围**: 核心架构、类型系统、代码组织

---

## 目录

1. [概述](#1-概述)
2. [问题一：Physics 模块反向依赖 Game 模块](#2-问题一physics-模块反向依赖-game-模块)
3. [问题二：PhysicsState 直接修改模式](#3-问题二physicsstate-直接修改模式)
4. [问题三：gameMode as any 类型安全缺失](#4-问题三gamemode-as-any-类型安全缺失)
5. [问题四：getEventKeyString 函数重复定义](#5-问题四geteventkeystring-函数重复定义)
6. [重构执行计划](#6-重构执行计划)
7. [风险评估与缓解措施](#7-风险评估与缓解措施)
8. [验收标准](#8-验收标准)

---

## 1. 概述

### 1.1 背景

在对 Dont-Stall 项目进行代码质量审查时，发现了四个 P0 级（最高优先级）的架构和代码问题。这些问题直接影响项目的可维护性、可测试性和类型安全性，需要优先解决。

### 1.2 问题清单

| 编号 | 问题 | 影响范围 | 严重程度 |
|------|------|----------|----------|
| P0-1 | Physics 模块反向依赖 Game 模块 | 架构分层 | 🔴 严重 |
| P0-2 | PhysicsState 直接修改模式 | 状态管理 | 🔴 严重 |
| P0-3 | `gameMode as any` 类型强制转换 | 类型安全 | 🔴 严重 |
| P0-4 | `getEventKeyString` 函数重复定义 | 代码维护 | 🟡 中等 |

### 1.3 重构目标

- 建立清晰的模块依赖方向（高层 → 低层）
- 实现不可变状态更新模式
- 消除不安全的类型断言
- 消除代码重复，建立共享工具库

### 1.4 预期收益

- **可维护性**: 模块边界清晰，修改影响范围可控
- **可测试性**: 状态变更可追踪，便于单元测试
- **类型安全**: 编译期发现类型错误，减少运行时异常
- **代码质量**: 消除重复，降低维护成本

---

## 2. 问题一：Physics 模块反向依赖 Game 模块

### 2.1 问题描述

#### 当前状态

物理引擎模块（低层）错误地导入了游戏逻辑模块（高层）的类型定义，违反了依赖倒置原则。

```
正确的依赖方向:
┌─────────┐
│  game/  │  (高层 - 游戏逻辑)
└────┬────┘
     │ 依赖
     ▼
┌─────────┐
│ physics/│  (低层 - 物理引擎)
└─────────┘

当前的错误依赖:
┌─────────┐
│  game/  │ ◄──┐
└────┬────┘    │ 反向依赖 ❌
     │         │
     ▼         │
┌─────────┐    │
│ physics/│ ───┘
└─────────┘
```

#### 问题位置

| 文件 | 行号 | 问题代码 |
|------|------|----------|
| `src/physics/chassis.ts` | 4 | `import { EnvironmentConfig } from '../game/types';` |
| `src/physics/physicsEngine.ts` | 4 | `import { EnvironmentConfig } from '../game/types';` |

#### 影响分析

1. **循环依赖风险**: 随着项目发展，可能形成循环依赖
2. **模块独立性**: 物理引擎无法独立测试或复用
3. **架构腐化**: 为后续的错误依赖开了先例

### 2.2 重构方案

#### 方案概述

将 `EnvironmentConfig` 类型定义从 `game/types.ts` 移动到 `physics/types.ts`，因为该类型本质上描述的是物理环境参数。

#### 详细步骤

**Step 1: 在 physics/types.ts 中定义 EnvironmentConfig**

```typescript
// src/physics/types.ts

/**
 * 物理环境配置
 * 描述影响物理模拟的环境参数
 */
export interface EnvironmentConfig {
  /** 重力加速度 (m/s²)，正值表示向下 */
  gravity: number;
  /** 路面坡度 (弧度)，正值表示上坡 */
  slope: number;
}
```

**Step 2: 更新 physics 模块的导入**

```typescript
// src/physics/chassis.ts
- import { EnvironmentConfig } from '../game/types';
+ import { EnvironmentConfig } from './types';

// src/physics/physicsEngine.ts
- import { EnvironmentConfig } from '../game/types';
+ import { EnvironmentConfig } from './types';
```

**Step 3: 更新 game/types.ts**

```typescript
// src/game/types.ts

// 方案 A: 从 physics 重新导出（推荐，保持向后兼容）
export { EnvironmentConfig } from '../physics/types';

// 方案 B: 完全移除，更新所有引用处（更彻底）
- export interface EnvironmentConfig { ... }
```

**Step 4: 更新其他引用位置**

检查并更新所有导入 `EnvironmentConfig` 的文件：

```typescript
// src/game/GameLoop.ts (如果有引用)
// src/config/levels.ts (如果有引用)
// 等等...
```

#### 文件变更清单

| 文件 | 变更类型 | 说明 |
|------|----------|------|
| `src/physics/types.ts` | 新增 | 添加 EnvironmentConfig 定义 |
| `src/physics/chassis.ts` | 修改 | 更新导入路径 |
| `src/physics/physicsEngine.ts` | 修改 | 更新导入路径 |
| `src/game/types.ts` | 修改 | 移除或重新导出 |

### 2.3 验证方法

```bash
# 1. 编译检查
npm run build

# 2. 验证无循环依赖
npx madge --circular src/

# 3. 验证依赖方向
npx madge --image dependency-graph.svg src/
```

---

## 3. 问题二：PhysicsState 直接修改模式

### 3.1 问题描述

#### 当前状态

`PhysicsSystem.handleVehicleLogic()` 方法直接修改传入的 `PhysicsState` 对象，这种 in-place mutation 模式导致：

1. 状态变更难以追踪
2. 无法实现时间旅行调试
3. 可能产生意外的副作用
4. 单元测试困难

#### 问题位置

**文件**: `src/game/systems/PhysicsSystem.ts`
**行号**: 30-118

```typescript
// 当前实现 - 直接修改传入对象
public handleVehicleLogic(
    state: PhysicsState,  // 被直接修改 ❌
    triggers: TriggerState,
    config: CarConfig,
    startPos: { x: number, y: number },
    startHeading: number,
    callbacks: GameLoopCallbacks
) {
    // 直接修改 state 的属性
    if (triggers.startEngine && !state.engineOn && !state.stalled) {
        state.engineOn = true;           // ❌ 直接修改
        state.rpm = config.engine.idleRPM; // ❌ 直接修改
        callbacks.onMessage('msg.engine_started');
    }

    // ... 更多直接修改
    state.position = { ...startPos };    // ❌ 直接修改
    state.heading = startHeading;        // ❌ 直接修改
    state.gear = nextGear;               // ❌ 直接修改
}
```

#### 对比：当前方法 vs PhysicsSystem.update()

```typescript
// update() 方法 - 返回新状态 ✓
public update(state: PhysicsState, ...): PhysicsState {
    return updatePhysics(state, config, inputs, environment, dt);
}

// handleVehicleLogic() 方法 - 直接修改 ❌
public handleVehicleLogic(state: PhysicsState, ...): void {
    state.xxx = yyy;  // 直接修改
}
```

### 3.2 重构方案

#### 方案概述

将 `handleVehicleLogic()` 重构为返回新状态对象的纯函数模式，与 `update()` 方法保持一致。

#### 设计原则

1. **不可变性**: 永不修改输入参数
2. **纯函数**: 相同输入产生相同输出
3. **显式返回**: 状态变更通过返回值传递

#### 详细步骤

**Step 1: 定义返回类型**

```typescript
// src/game/systems/PhysicsSystem.ts

/**
 * 车辆逻辑处理结果
 */
interface VehicleLogicResult {
  /** 更新后的状态 */
  state: PhysicsState;
  /** 需要显示的消息键 (可选) */
  message?: string;
  /** 是否发生了状态变更 */
  hasChanged: boolean;
}
```

**Step 2: 重构方法签名**

```typescript
// 原签名
public handleVehicleLogic(
    state: PhysicsState,
    triggers: TriggerState,
    config: CarConfig,
    startPos: { x: number, y: number },
    startHeading: number,
    callbacks: GameLoopCallbacks
): void

// 新签名
public handleVehicleLogic(
    state: PhysicsState,
    triggers: TriggerState,
    config: CarConfig,
    startPos: { x: number, y: number },
    startHeading: number
): VehicleLogicResult
```

**Step 3: 重构实现逻辑**

```typescript
public handleVehicleLogic(
    state: PhysicsState,
    triggers: TriggerState,
    config: CarConfig,
    startPos: { x: number, y: number },
    startHeading: number
): VehicleLogicResult {
    // 创建状态副本
    let newState = { ...state };
    let message: string | undefined;
    let hasChanged = false;

    // 发动机启动逻辑
    if (triggers.startEngine && !state.engineOn && !state.stalled) {
        newState = {
            ...newState,
            engineOn: true,
            rpm: config.engine.idleRPM
        };
        message = 'msg.engine_started';
        hasChanged = true;
    }

    // 换挡逻辑
    if (triggers.shiftUp) {
        if (state.clutchPosition > 0.5) {
            const nextGear = state.gear + 1;
            if (nextGear < config.transmission.gearRatios.length) {
                newState = { ...newState, gear: nextGear };
                hasChanged = true;
            }
        } else {
            message = 'msg.clutch_warn';
        }
    }

    // 重置逻辑
    if (triggers.resetPosition) {
        newState = {
            ...newState,
            position: { ...startPos },
            heading: startHeading,
            velocity: { x: 0, y: 0 },
            localVelocity: { x: 0, y: 0 },
            rpm: 0,
            gear: 0,
            engineOn: false,
            stalled: false,
            // ... 其他重置字段
        };
        hasChanged = true;
    }

    // ... 其他逻辑

    return { state: newState, message, hasChanged };
}
```

**Step 4: 更新调用方 (GameLoop.ts)**

```typescript
// src/game/GameLoop.ts

private tick(dt: number) {
    // ... 获取依赖 ...

    // 原代码
    // this.physicsSystem.handleVehicleLogic(
    //     this.state, triggers, config, level.startPos, level.startHeading, this.deps.callbacks
    // );

    // 新代码
    const vehicleResult = this.physicsSystem.handleVehicleLogic(
        this.state,
        triggers,
        config,
        level.startPos,
        level.startHeading
    );

    // 应用状态变更
    if (vehicleResult.hasChanged) {
        this.state = vehicleResult.state;
    }

    // 处理消息
    if (vehicleResult.message) {
        this.deps.callbacks.onMessage(vehicleResult.message);
    }

    // 继续后续物理更新
    this.state = this.physicsSystem.update(
        this.state,
        inputs,
        config,
        environment,
        dt
    );
}
```

**Step 5: 创建状态工厂函数**

为了简化状态重置逻辑，创建工厂函数：

```typescript
// src/physics/factory.ts

/**
 * 创建重置后的物理状态
 */
export function createResetState(
    currentState: PhysicsState,
    startPos: { x: number; y: number },
    startHeading: number
): PhysicsState {
    return {
        ...currentState,
        position: { ...startPos },
        heading: startHeading,
        velocity: { x: 0, y: 0 },
        localVelocity: { x: 0, y: 0 },
        angularVelocity: 0,
        rpm: 0,
        gear: 0,
        engineOn: false,
        stalled: false,
        starterActive: false,
        stoppingState: StoppingState.MOVING,
        stopTimer: 0,
        virtualThrottle: 0,
        virtualBrake: 0,
        virtualClutch: 0,
        virtualSteering: 0,
        handbrakeInput: 1.0,
        handbrakePulled: true
    };
}
```

#### 文件变更清单

| 文件 | 变更类型 | 说明 |
|------|----------|------|
| `src/game/systems/PhysicsSystem.ts` | 重构 | 方法返回新状态而非修改 |
| `src/game/GameLoop.ts` | 修改 | 更新调用方式 |
| `src/physics/factory.ts` | 新增/修改 | 添加 createResetState |

### 3.3 迁移策略

考虑到变更范围较大，建议采用渐进式迁移：

**阶段 1: 并行实现**
- 保留原方法 `handleVehicleLogic`
- 新增方法 `handleVehicleLogicPure`
- GameLoop 中使用新方法

**阶段 2: 验证稳定**
- 运行完整测试套件
- 手动测试关键场景
- 监控性能指标

**阶段 3: 移除旧实现**
- 删除 `handleVehicleLogic` 旧实现
- 重命名 `handleVehicleLogicPure` 为 `handleVehicleLogic`

### 3.4 验证方法

```typescript
// 单元测试示例
describe('PhysicsSystem.handleVehicleLogic', () => {
    it('should not modify the input state', () => {
        const originalState = createInitialState(...);
        const originalStateCopy = JSON.parse(JSON.stringify(originalState));

        const triggers = { startEngine: true, ... };
        physicsSystem.handleVehicleLogic(originalState, triggers, config, pos, heading);

        // 验证原状态未被修改
        expect(originalState).toEqual(originalStateCopy);
    });

    it('should return new state with engine started', () => {
        const state = createInitialState(...);
        const triggers = { startEngine: true };

        const result = physicsSystem.handleVehicleLogic(state, triggers, config, pos, heading);

        expect(result.state.engineOn).toBe(true);
        expect(result.message).toBe('msg.engine_started');
        expect(result.hasChanged).toBe(true);
    });
});
```

---

## 4. 问题三：gameMode as any 类型安全缺失

### 4.1 问题描述

#### 当前状态

在 `App.tsx` 中使用 `as any` 强制类型转换绕过 TypeScript 的类型检查，完全丧失类型安全。

**文件**: `src/app/App.tsx`
**行号**: 324

```typescript
<GameCanvas
    level={currentLevel}
    mode={gameMode as any}  // ❌ 不安全的类型转换
    carConfig={carConfig}
    activeLesson={activeLesson}
    onExit={handleExit}
    onLessonFinish={handleLessonFinish}
/>
```

#### 根本原因分析

```typescript
// App.tsx 中的类型定义
type ExtendedGameMode = GameMode | 'LESSON';

// GameMode 枚举
enum GameMode {
    LEVELS = 'LEVELS',
    SANDBOX = 'SANDBOX'
}

// GameCanvas 期望的 mode 类型
interface GameCanvasProps {
    mode: GameMode;  // 只接受 GameMode 枚举
    // ...
}

// 问题：'LESSON' 不在 GameMode 枚举中
// ExtendedGameMode 包含 'LESSON'，但 GameCanvasProps.mode 只接受 GameMode
```

#### 影响分析

1. **类型检查失效**: 任何值都可以传入，编译器无法发现错误
2. **运行时风险**: 可能传入无效值导致运行时错误
3. **代码可读性**: 隐藏了真实的类型关系

### 4.2 重构方案

#### 方案选择

| 方案 | 优点 | 缺点 | 推荐度 |
|------|------|------|--------|
| A: 扩展 GameMode 枚举 | 简单直接 | 可能影响其他使用处 | ⭐⭐⭐ |
| B: GameCanvas 接受联合类型 | 灵活 | 需要修改组件接口 | ⭐⭐⭐⭐ |
| C: 类型守卫 + 条件渲染 | 类型安全 | 代码稍复杂 | ⭐⭐⭐⭐⭐ |

**推荐方案: C - 类型守卫 + 条件渲染**

#### 详细步骤

**Step 1: 定义统一的游戏模式类型**

```typescript
// src/game/types.ts

/**
 * 基础游戏模式（用于核心游戏逻辑）
 */
export enum GameMode {
    LEVELS = 'LEVELS',
    SANDBOX = 'SANDBOX'
}

/**
 * 扩展游戏模式（用于 App 层 UI 状态管理）
 */
export type AppGameMode = GameMode | 'LESSON';

/**
 * GameCanvas 组件支持的模式
 */
export type GameCanvasMode = GameMode | 'LESSON';
```

**Step 2: 更新 GameCanvas Props**

```typescript
// src/app/components/GameCanvas.tsx

interface GameCanvasProps {
    level: LevelData;
    mode: GameCanvasMode;  // 使用新的联合类型
    carConfig: CarConfig;
    activeLesson?: LessonDefinition;
    onExit: () => void;
    onLessonFinish?: (result: LessonResult) => void;
}
```

**Step 3: 创建类型守卫**

```typescript
// src/game/types.ts 或 src/utils/typeGuards.ts

/**
 * 检查值是否为有效的 GameCanvasMode
 */
export function isValidGameCanvasMode(value: unknown): value is GameCanvasMode {
    return (
        value === GameMode.LEVELS ||
        value === GameMode.SANDBOX ||
        value === 'LESSON'
    );
}

/**
 * 检查值是否为课程模式
 */
export function isLessonMode(mode: AppGameMode): mode is 'LESSON' {
    return mode === 'LESSON';
}

/**
 * 检查值是否为基础游戏模式
 */
export function isBaseGameMode(mode: AppGameMode): mode is GameMode {
    return mode === GameMode.LEVELS || mode === GameMode.SANDBOX;
}
```

**Step 4: 更新 App.tsx**

```typescript
// src/app/App.tsx

// 导入类型和守卫
import { AppGameMode, GameCanvasMode, isValidGameCanvasMode } from '../game/types';

const AppContent: React.FC = () => {
    const [gameMode, setGameMode] = useState<AppGameMode>(GameMode.LEVELS);

    // ... 其他代码 ...

    // 渲染 GameCanvas（移除 as any）
    return (
        <div>
            {/* 方案 A: 直接使用（因为类型已兼容） */}
            <GameCanvas
                level={currentLevel}
                mode={gameMode}  // ✓ 类型安全
                carConfig={carConfig}
                activeLesson={activeLesson}
                onExit={handleExit}
                onLessonFinish={handleLessonFinish}
            />

            {/* 方案 B: 使用类型守卫（更严格） */}
            {isValidGameCanvasMode(gameMode) && (
                <GameCanvas
                    level={currentLevel}
                    mode={gameMode}
                    carConfig={carConfig}
                    activeLesson={activeLesson}
                    onExit={handleExit}
                    onLessonFinish={handleLessonFinish}
                />
            )}
        </div>
    );
};
```

**Step 5: 更新 GameCanvas 内部逻辑**

```typescript
// src/app/components/GameCanvas.tsx

const GameCanvasContent: React.FC<GameCanvasProps> = ({
    level,
    mode,
    carConfig,
    activeLesson,
    // ...
}) => {
    // 使用类型守卫处理不同模式
    const isInLessonMode = mode === 'LESSON';
    const isInSandboxMode = mode === GameMode.SANDBOX;

    // 根据模式决定行为
    useEffect(() => {
        if (isInLessonMode && activeLesson) {
            // 课程模式逻辑
        } else if (isInSandboxMode) {
            // 沙盒模式逻辑
        } else {
            // 关卡模式逻辑
        }
    }, [mode, activeLesson]);

    // ...
};
```

#### 文件变更清单

| 文件 | 变更类型 | 说明 |
|------|----------|------|
| `src/game/types.ts` | 修改 | 添加 AppGameMode, GameCanvasMode 类型和守卫 |
| `src/app/components/GameCanvas.tsx` | 修改 | 更新 Props 类型定义 |
| `src/app/App.tsx` | 修改 | 移除 `as any`，使用正确类型 |

### 4.3 验证方法

```bash
# 1. TypeScript 严格模式编译
npx tsc --noEmit --strict

# 2. 确保没有 any 类型
npx tsc --noEmit 2>&1 | grep -c "any"
# 期望结果: 0 或减少
```

```typescript
// 类型测试
// 以下代码应该编译通过
const mode1: GameCanvasMode = GameMode.LEVELS;     // ✓
const mode2: GameCanvasMode = GameMode.SANDBOX;    // ✓
const mode3: GameCanvasMode = 'LESSON';            // ✓

// 以下代码应该编译失败
const mode4: GameCanvasMode = 'INVALID';           // ✗ 编译错误
const mode5: GameCanvasMode = 123;                 // ✗ 编译错误
```

---

## 5. 问题四：getEventKeyString 函数重复定义

### 5.1 问题描述

#### 当前状态

`getEventKeyString` 函数在两个文件中完全重复定义，违反 DRY (Don't Repeat Yourself) 原则。

**位置 A**: `src/app/hooks/useInputControl.ts:21-34`
**位置 B**: `src/app/components/ControlsSettings.tsx:37-48`

```typescript
// 两处完全相同的实现
const getEventKeyString = (e: KeyboardEvent): string => {
    const isShift = e.code === 'ShiftLeft' || e.code === 'ShiftRight';
    const isCtrl = e.code === 'ControlLeft' || e.code === 'ControlRight';
    const isAlt = e.code === 'AltLeft' || e.code === 'AltRight';

    const parts = [];
    if (e.shiftKey && !isShift) parts.push('Shift');
    if (e.ctrlKey && !isCtrl) parts.push('Ctrl');
    if (e.altKey && !isAlt) parts.push('Alt');

    parts.push(e.code);
    return parts.join('+');
};
```

#### 影响分析

1. **维护成本**: 修复 bug 需要同时修改两处
2. **一致性风险**: 未来可能只修改一处导致行为不一致
3. **代码膨胀**: 不必要的代码重复

### 5.2 重构方案

#### 方案概述

创建共享的键盘工具模块，集中管理键盘事件相关的工具函数。

#### 详细步骤

**Step 1: 创建键盘工具模块**

```typescript
// src/utils/keyboard.ts

/**
 * 键盘事件工具函数
 * 提供键盘事件处理的通用功能
 */

/**
 * 检查按键是否为修饰键
 */
export function isModifierKey(code: string): boolean {
    return (
        code === 'ShiftLeft' ||
        code === 'ShiftRight' ||
        code === 'ControlLeft' ||
        code === 'ControlRight' ||
        code === 'AltLeft' ||
        code === 'AltRight' ||
        code === 'MetaLeft' ||
        code === 'MetaRight'
    );
}

/**
 * 检查是否为 Shift 键
 */
export function isShiftKey(code: string): boolean {
    return code === 'ShiftLeft' || code === 'ShiftRight';
}

/**
 * 检查是否为 Ctrl 键
 */
export function isCtrlKey(code: string): boolean {
    return code === 'ControlLeft' || code === 'ControlRight';
}

/**
 * 检查是否为 Alt 键
 */
export function isAltKey(code: string): boolean {
    return code === 'AltLeft' || code === 'AltRight';
}

/**
 * 将键盘事件转换为标准化的按键字符串
 *
 * @description
 * 生成格式如 "Shift+KeyW", "Ctrl+Alt+KeyA" 的字符串
 * 用于键位绑定的存储和比对
 *
 * @example
 * // 按下 Shift + W
 * getEventKeyString(event) // => "Shift+KeyW"
 *
 * // 按下 Ctrl + Alt + A
 * getEventKeyString(event) // => "Ctrl+Alt+KeyA"
 *
 * // 单独按下 Shift
 * getEventKeyString(event) // => "ShiftLeft" 或 "ShiftRight"
 *
 * @param e - 键盘事件对象
 * @returns 标准化的按键字符串
 */
export function getEventKeyString(e: KeyboardEvent): string {
    const parts: string[] = [];

    // 添加修饰键（排除当前按下的是修饰键本身的情况）
    if (e.shiftKey && !isShiftKey(e.code)) {
        parts.push('Shift');
    }
    if (e.ctrlKey && !isCtrlKey(e.code)) {
        parts.push('Ctrl');
    }
    if (e.altKey && !isAltKey(e.code)) {
        parts.push('Alt');
    }

    // 添加主按键
    parts.push(e.code);

    return parts.join('+');
}

/**
 * 解析按键字符串为组成部分
 *
 * @example
 * parseKeyString("Shift+KeyW") // => { modifiers: ['Shift'], key: 'KeyW' }
 *
 * @param keyString - 按键字符串
 * @returns 解析后的对象
 */
export function parseKeyString(keyString: string): {
    modifiers: string[];
    key: string;
} {
    const parts = keyString.split('+');
    const key = parts.pop() || '';
    return {
        modifiers: parts,
        key
    };
}

/**
 * 检查两个按键字符串是否等价
 * （考虑修饰键顺序可能不同的情况）
 */
export function areKeyStringsEqual(a: string, b: string): boolean {
    const parsedA = parseKeyString(a);
    const parsedB = parseKeyString(b);

    if (parsedA.key !== parsedB.key) return false;
    if (parsedA.modifiers.length !== parsedB.modifiers.length) return false;

    const sortedModifiersA = [...parsedA.modifiers].sort();
    const sortedModifiersB = [...parsedB.modifiers].sort();

    return sortedModifiersA.every((mod, i) => mod === sortedModifiersB[i]);
}
```

**Step 2: 更新 useInputControl.ts**

```typescript
// src/app/hooks/useInputControl.ts

- // 删除本地定义的 getEventKeyString
- const getEventKeyString = (e: KeyboardEvent): string => {
-     // ...
- };

+ // 从共享模块导入
+ import { getEventKeyString, isModifierKey } from '../../utils/keyboard';

// 使用导入的函数
useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
        const keyString = getEventKeyString(e);  // 使用导入的函数
        // ...
    };
    // ...
}, [/* ... */]);
```

**Step 3: 更新 ControlsSettings.tsx**

```typescript
// src/app/components/ControlsSettings.tsx

- // 删除本地定义的 getEventKeyString
- // 删除注释: "Logic duplicated from useInputControl to ensure consistency"
- const getEventKeyString = (e: KeyboardEvent): string => {
-     // ...
- };

+ // 从共享模块导入
+ import { getEventKeyString, isModifierKey } from '../../utils/keyboard';

useEffect(() => {
    if (!listeningAction) return;

-   const isModifierKey = (code: string) => { ... };

    const handleKeyDown = (e: KeyboardEvent) => {
        if (isModifierKey(e.code)) return;
        const keyString = getEventKeyString(e);  // 使用导入的函数
        // ...
    };
    // ...
}, [listeningAction, currentMapping, updateBinding]);
```

**Step 4: 添加单元测试**

```typescript
// src/utils/__tests__/keyboard.test.ts

import {
    getEventKeyString,
    isModifierKey,
    parseKeyString,
    areKeyStringsEqual
} from '../keyboard';

describe('keyboard utils', () => {
    describe('getEventKeyString', () => {
        it('should return key code for simple key press', () => {
            const event = new KeyboardEvent('keydown', { code: 'KeyW' });
            expect(getEventKeyString(event)).toBe('KeyW');
        });

        it('should include Shift modifier', () => {
            const event = new KeyboardEvent('keydown', {
                code: 'KeyW',
                shiftKey: true
            });
            expect(getEventKeyString(event)).toBe('Shift+KeyW');
        });

        it('should not duplicate Shift when pressing Shift key itself', () => {
            const event = new KeyboardEvent('keydown', {
                code: 'ShiftLeft',
                shiftKey: true
            });
            expect(getEventKeyString(event)).toBe('ShiftLeft');
        });

        it('should combine multiple modifiers', () => {
            const event = new KeyboardEvent('keydown', {
                code: 'KeyA',
                shiftKey: true,
                ctrlKey: true
            });
            expect(getEventKeyString(event)).toBe('Shift+Ctrl+KeyA');
        });
    });

    describe('isModifierKey', () => {
        it('should return true for modifier keys', () => {
            expect(isModifierKey('ShiftLeft')).toBe(true);
            expect(isModifierKey('ControlRight')).toBe(true);
            expect(isModifierKey('AltLeft')).toBe(true);
        });

        it('should return false for regular keys', () => {
            expect(isModifierKey('KeyW')).toBe(false);
            expect(isModifierKey('Space')).toBe(false);
        });
    });

    describe('areKeyStringsEqual', () => {
        it('should match identical strings', () => {
            expect(areKeyStringsEqual('Shift+KeyW', 'Shift+KeyW')).toBe(true);
        });

        it('should match strings with different modifier order', () => {
            expect(areKeyStringsEqual('Shift+Ctrl+KeyA', 'Ctrl+Shift+KeyA')).toBe(true);
        });

        it('should not match different keys', () => {
            expect(areKeyStringsEqual('Shift+KeyW', 'Shift+KeyA')).toBe(false);
        });
    });
});
```

#### 文件变更清单

| 文件 | 变更类型 | 说明 |
|------|----------|------|
| `src/utils/keyboard.ts` | 新增 | 键盘工具函数模块 |
| `src/utils/__tests__/keyboard.test.ts` | 新增 | 单元测试 |
| `src/app/hooks/useInputControl.ts` | 修改 | 删除重复代码，使用导入 |
| `src/app/components/ControlsSettings.tsx` | 修改 | 删除重复代码，使用导入 |

### 5.3 扩展建议

考虑在同一模块中添加更多键盘相关工具：

```typescript
// src/utils/keyboard.ts (扩展)

/**
 * 格式化按键标签用于显示
 * @example formatKeyLabel('KeyW') => 'W'
 * @example formatKeyLabel('ArrowUp') => '↑'
 */
export function formatKeyLabel(code: string): string {
    const KEY_LABELS: Record<string, string> = {
        'ArrowUp': '↑',
        'ArrowDown': '↓',
        'ArrowLeft': '←',
        'ArrowRight': '→',
        'Space': '␣',
        'Escape': 'Esc',
        'Backspace': '⌫',
        'Enter': '↵',
        'Tab': '⇥',
        // ...
    };

    // 移除 "Key" 前缀
    let label = code.replace(/^Key/, '');

    // 应用特殊映射
    return KEY_LABELS[code] || label;
}
```

---

## 6. 重构执行计划

### 6.1 执行顺序

建议按以下顺序执行重构，以最小化风险和依赖冲突：

```
Phase 1: 基础设施 (低风险)
├── P0-4: getEventKeyString 提取
└── P0-1: EnvironmentConfig 移动

Phase 2: 类型系统 (中等风险)
└── P0-3: gameMode 类型修复

Phase 3: 核心重构 (高风险)
└── P0-2: PhysicsState 不可变重构
```

### 6.2 详细时间表

| 阶段 | 任务 | 预计工作量 | 依赖 |
|------|------|------------|------|
| Phase 1.1 | P0-4: 创建 keyboard.ts 工具模块 | 2h | 无 |
| Phase 1.2 | P0-4: 更新引用文件 | 1h | Phase 1.1 |
| Phase 1.3 | P0-4: 添加单元测试 | 1h | Phase 1.1 |
| Phase 1.4 | P0-1: 移动 EnvironmentConfig | 1h | 无 |
| Phase 2.1 | P0-3: 定义类型和守卫 | 1h | 无 |
| Phase 2.2 | P0-3: 更新 GameCanvas Props | 1h | Phase 2.1 |
| Phase 2.3 | P0-3: 更新 App.tsx | 1h | Phase 2.2 |
| Phase 3.1 | P0-2: 定义 VehicleLogicResult | 1h | 无 |
| Phase 3.2 | P0-2: 重构 handleVehicleLogic | 3h | Phase 3.1 |
| Phase 3.3 | P0-2: 更新 GameLoop 调用 | 2h | Phase 3.2 |
| Phase 3.4 | P0-2: 添加单元测试 | 2h | Phase 3.2 |

**总预计工作量**: 16 小时

### 6.3 代码审查清单

每个 Phase 完成后，需要进行代码审查，确认：

- [ ] 编译通过，无 TypeScript 错误
- [ ] 所有现有测试通过
- [ ] 新增代码有对应测试
- [ ] 手动测试关键功能正常
- [ ] 无性能回退
- [ ] 代码符合项目规范

---

## 7. 风险评估与缓解措施

### 7.1 风险矩阵

| 风险 | 可能性 | 影响 | 缓解措施 |
|------|--------|------|----------|
| P0-2 重构引入状态 bug | 中 | 高 | 渐进式迁移 + 完整测试 |
| 类型变更导致编译错误 | 高 | 低 | 逐步修复，保持可编译 |
| 遗漏引用位置 | 中 | 中 | 使用 IDE 重构功能 |
| 性能回退（对象复制） | 低 | 中 | 性能测试基准 |

### 7.2 回滚策略

每个 Phase 应该在单独的 Git 分支进行：

```bash
# Phase 1
git checkout -b refactor/p0-phase1
# 完成后
git checkout main && git merge refactor/p0-phase1

# Phase 2
git checkout -b refactor/p0-phase2
# ...
```

如果某个 Phase 出现严重问题：

```bash
# 回滚到上一个稳定状态
git revert HEAD~n..HEAD
# 或
git reset --hard <last-stable-commit>
```

### 7.3 特别注意事项

#### P0-2 (PhysicsState 重构) 特别风险

1. **状态同步**: 确保 GameLoop 中的状态更新顺序正确
2. **性能**: 对象复制可能影响帧率，需要性能测试
3. **副作用**: 确保所有原来依赖直接修改的地方都已更新

**性能优化建议**:
```typescript
// 如果性能成为问题，可以使用 immer 库
import produce from 'immer';

const result = produce(state, draft => {
    draft.engineOn = true;
    draft.rpm = idleRPM;
});
```

---

## 8. 验收标准

### 8.1 功能验收

- [ ] 游戏启动正常
- [ ] 所有游戏模式（关卡/沙盒/课程）可正常切换
- [ ] 发动机启动、换挡、重置功能正常
- [ ] 键位设置界面功能正常
- [ ] 所有课程可正常完成

### 8.2 技术验收

- [ ] `npm run build` 无错误
- [ ] `npm run test` 全部通过
- [ ] 无 `as any` 类型断言
- [ ] 无循环依赖 (`madge --circular` 返回空)
- [ ] physics 模块不依赖 game 模块

### 8.3 代码质量验收

- [ ] 无重复代码（`getEventKeyString`）
- [ ] 新增代码有 JSDoc 注释
- [ ] 新增代码有单元测试
- [ ] 代码符合 ESLint 规则

### 8.4 性能验收

- [ ] 帧率无明显下降（< 5%）
- [ ] 内存使用无明显增长（< 10%）

---

## 附录

### A. 相关文件快速定位

```
P0-1 (依赖反向):
├── src/physics/types.ts          (目标位置)
├── src/physics/chassis.ts        (需更新导入)
├── src/physics/physicsEngine.ts  (需更新导入)
└── src/game/types.ts             (原位置)

P0-2 (状态直接修改):
├── src/game/systems/PhysicsSystem.ts  (主要重构)
├── src/game/GameLoop.ts               (调用方更新)
└── src/physics/factory.ts             (工厂函数)

P0-3 (类型安全):
├── src/game/types.ts                  (类型定义)
├── src/app/App.tsx                    (使用处)
└── src/app/components/GameCanvas.tsx  (Props 定义)

P0-4 (代码重复):
├── src/utils/keyboard.ts              (新建)
├── src/app/hooks/useInputControl.ts   (删除重复)
└── src/app/components/ControlsSettings.tsx (删除重复)
```

### B. 参考资料

- [TypeScript 官方文档 - Type Guards](https://www.typescriptlang.org/docs/handbook/2/narrowing.html)
- [React 文档 - 不可变数据](https://react.dev/learn/updating-objects-in-state)
- [Immer 库文档](https://immerjs.github.io/immer/)
- [Clean Code - DRY 原则](https://en.wikipedia.org/wiki/Don%27t_repeat_yourself)
- [依赖倒置原则 (DIP)](https://en.wikipedia.org/wiki/Dependency_inversion_principle)

---

> **文档维护者**: Claude Code
> **最后更新**: 2024-12-08
> **下次评审**: 重构完成后
