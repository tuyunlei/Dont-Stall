# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project Overview

**Don't Stall** 是一个基于浏览器的驾驶模拟器，专注于教授手动挡汽车的离合器控制和起步技巧。项目使用 React + TypeScript + Vite 构建，采用 Canvas 2D 渲染，内置了真实的物理引擎模拟动力总成、离合器、底盘动力学。

## Commands

```bash
npm install          # 安装依赖
npm run dev          # 启动开发服务器 (localhost:3000)
npm run build        # TypeScript 检查 + 生产构建

# 测试
npm run test         # 启动 Vitest watch 模式
npm run test:run     # 运行测试（单次）
npm run test:ci      # CI 模式（含覆盖率，门禁 50%）

# 代码质量
npm run lint         # ESLint 检查
npm run lint:fix     # ESLint 自动修复
npm run format       # Prettier 格式化
npm run format:check # Prettier 检查
npm run typecheck    # TypeScript 类型检查

# 架构约束
npm run dep:check    # 依赖方向检查
npm run lint:size    # 文件大小检查
npm run lint:dead    # Dead code 检测
npm run lint:arch    # 完整架构检查（上述三项）
```

## Git Workflow

### 分支模型

采用 **develop + feature** 分支模型：

```
develop          # 主开发分支，保持可构建状态
  └── feature/*  # 功能分支，所有改动都在此进行
```

- `develop`: 主开发分支，禁止直接提交
- `feature/<name>`: 功能分支，**所有改动**（包括小改动）都必须从 develop 创建 feature 分支
- `main`: 暂不使用，后续用于稳定版本发布

**分支命名**: `feature/<type>-<description>`
```bash
feature/feat-tire-physics        # 新功能
feature/fix-stall-detection      # Bug 修复
feature/refactor-input-system    # 重构
feature/docs-update-readme       # 文档
```

### 工作流程

#### 1. 开始新任务

```bash
git checkout develop
git pull origin develop
git checkout -b feature/<type>-<description>
```

#### 2. 开发过程中

- 在 feature 分支上正常提交
- 提交信息遵循 Conventional Commits 规范

#### 3. 准备合入

合入 develop 前**必须满足以下条件**：

1. **Lint 通过**: `npm run lint` 无错误
2. **类型检查通过**: `npm run typecheck` 无错误
3. **测试通过**: `npm run test:ci` 全部通过（覆盖率 ≥ 50%）
4. **构建通过**: `npm run build` 无错误
5. **用户确认**: 必须获得用户明确允许才能合入

**注意**: Git hooks 会在 commit 时自动运行 lint-staged，在 push 时自动运行测试和架构检查。

#### 4. 合入 develop

```bash
git checkout develop
git merge --no-ff feature/<name>  # 禁止 fast-forward，保留合并历史
git branch -d feature/<name>      # 删除已合并的 feature 分支
```

### 提交规范

采用 [Conventional Commits](https://www.conventionalcommits.org/) 格式：

```
<type>(<scope>): <description>
```

**Type 类型**:
| Type | 说明 |
|------|------|
| `feat` | 新功能 |
| `fix` | Bug 修复 |
| `refactor` | 代码重构（不改变功能） |
| `docs` | 文档更新 |
| `test` | 测试相关 |
| `chore` | 构建/工具链/依赖更新 |

**Scope（可选）**: 模块名，如 `physics`、`dashboard`、`input`、`canvas`

**提交示例**:
```bash
feat(physics): add tire slip model
fix(dashboard): correct RPM gauge overflow
refactor: centralize input key string generation
docs: update architecture section
```

## Architecture

### 核心分层

```
src/
├── physics/          # 物理引擎核心（纯函数，无副作用）
├── game/             # 游戏逻辑层（GameLoop、课程系统、事件）
├── config/           # 车辆配置、关卡定义、课程定义
├── app/              # React UI 层（组件、Hooks、渲染器）
├── tests/            # 浏览器内测试框架
├── locales/          # i18n（中英文）
└── utils/            # 数学工具函数
```

### 物理引擎 (`src/physics/`)

物理模拟分为三个阶段，每帧按顺序执行：

1. **Input Processing** (`inputSystem.ts`): 处理键盘/虚拟踏板输入，应用低通滤波平滑
2. **Powertrain** (`powertrain.ts`): 发动机扭矩、离合器状态机（LOCKED/SLIPPING/DISCONNECTED）、变速箱
3. **Chassis** (`chassis.ts`): 轮胎力学、载荷转移、停车状态机（MOVING/STOPPING/STOPPED）

**模块化子目录** (`physics/modules/`):
- `engine.ts`, `engineState.ts`: 发动机状态逻辑
- `transmission.ts`, `brakes.ts`: 变速箱和制动
- `tireForces.ts`, `motionIntegration.ts`, `stoppingState.ts`: 底盘子系统

关键设计文档：`docs/physics_design.md`

### 游戏循环 (`src/game/GameLoop.ts`)

- 使用 `requestAnimationFrame` + 固定时间步长（16ms/60Hz）的累加器模式
- Systems: `PhysicsSystem`（物理更新）、`InputSystem`（输入合并）
- 可选挂载 `LessonRuntime` 进行课程进度追踪

### 课程系统 (`src/game/lessonTypes.ts`, `lessonRuntime.ts`)

- **Condition DSL**: 支持 `atomic` 条件和 `and/or/not` 组合
- **ObjectiveDefinition**: 课程目标，支持 `mustHoldForMs` 持续时间判定
- **ScoringDefinition**: 评分规则（熄火扣分、碰撞扣分、超时扣分）
- **LessonRuntime**: 运行时状态机，追踪目标完成、失败条件、提示触发

### 车辆配置 (`src/config/types.ts`)

`CarConfig` 是物理引擎的核心输入，包含：
- `engine`: 扭矩曲线、怠速 PID、起动机配置
- `transmission`: 齿轮比、离合器容量、迟滞参数
- `chassis`: 质量、轴距、轮胎刚度
- `controls`: 输入响应时间常数
- `feel`: 停车阈值、低速混合区间
- `drivetrainMode`: `'NORMAL'` | `'C1_TRAINER'`（C1 模式禁用自动防熄火）

### 渲染 (`src/app/render/`)

- `CarRenderer`: 车辆绘制（支持转向轮可视化）
- `MapRenderer`: 场地元素（墙、停车位、锥桶）
- `GridRenderer`: 背景网格

## Architecture Constraints

项目使用自动化工具强制执行以下架构约束：

### 依赖方向约束

| 模块 | 允许依赖 | 禁止依赖 |
|------|----------|----------|
| `physics/` | config/, utils/ | app/, game/ |
| `game/` | physics/, config/, utils/ | app/ |
| `config/` | game/lessonTypes (仅类型) | app/, physics/ |
| `utils/` | （无） | 所有其他层 |

工具：dependency-cruiser（`npm run dep:check`）

### 代码复杂度约束

| 约束类型 | 阈值 | 工具 |
|----------|------|------|
| 文件大小 | 300 行 | check-file-size.js |
| 圈复杂度 | 15 | ESLint complexity |
| 函数行数 | 80 行 | ESLint max-lines-per-function |
| no-any | error | ESLint @typescript-eslint/no-explicit-any |
| no-default-export | error | ESLint import/no-default-export |
| import 排序 | 分组 + 字母序 | ESLint import/order |
| Dead code | 未使用导出/文件 | knip |

所有约束均无白名单例外。

## Key Patterns

### 物理状态不可变
物理函数返回新状态对象，不修改输入：
```typescript
const nextState = updatePhysics(state, config, inputs, env, dt);
```

### 离合器状态机带迟滞
参见 `docs/physics_design.md` §1。锁止/打滑切换使用 `clutchHysteresis` 防止高频振荡。

### 停车状态机
参见 `docs/physics_design.md` §3。低速时使用 `StoppingState` 枚举管理，避免数值积分抖动。

### 条件求值器
`conditionEvaluator.ts` 实现 DSL 求值，支持递归 `and/or/not` 和 `holdDuration` 持续判定。

## Testing

### Vitest（推荐）

使用 Vitest 运行测试，支持覆盖率检查：

```bash
npm run test         # watch 模式
npm run test:run     # 单次运行
npm run test:ci      # CI 模式（含覆盖率门禁）
```

测试文件位于 `src/__tests__/`，通过适配器复用 `src/tests/` 中的测试定义。

### 浏览器内测试（调试用）

测试也可通过浏览器内置 UI 运行（主菜单 → Tests），便于开发调试。

### 测试分类

- **Unit Tests** (`src/tests/modules/unit_*.ts`): 测试独立函数（powertrain、chassis、evaluator）
- **Scenario Tests** (`src/tests/modules/scn_*.ts`): 模拟多帧物理循环验证行为

## Path Alias

`@/*` 映射到项目根目录（见 `tsconfig.json`）。
