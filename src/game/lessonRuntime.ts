import { evaluateCondition } from './conditionEvaluator';
import { GameEvent } from './events';
import {
  FailureMetadata,
  HintRuntimeState,
  LessonCallbacks,
  LessonRuntimeState,
  LessonRuntimeStatus,
  ObjectiveRuntimeState,
} from './lessonRuntimeTypes';
import { calculateScoreResult, calculateScoreValue } from './lessonScoring';
import { LessonDefinition, LessonResult } from './lessonTypes';
import { TelemetrySnapshot } from './telemetry';

export type {
  FailureMetadata,
  LessonCallbacks,
  LessonRuntimeState,
  LessonRuntimeStatus,
  ObjectiveRuntimeState,
} from './lessonRuntimeTypes';

export class LessonRuntime {
  private lesson: LessonDefinition;
  private callbacks: LessonCallbacks;

  private status: LessonRuntimeStatus = 'idle';
  private elapsedMs: number = 0;

  private stallCount: number = 0;
  private collisionCount: number = 0;
  private wasStalled: boolean = false;

  private objectiveStates: Map<string, ObjectiveRuntimeState> = new Map();
  private hintStates: Map<string, HintRuntimeState> = new Map();

  private finalResult?: LessonResult;
  private failureReason?: { code: string; description?: string; meta?: FailureMetadata };

  constructor(lesson: LessonDefinition, callbacks: LessonCallbacks) {
    this.lesson = lesson;
    this.callbacks = callbacks;
    this.reset();
  }

  public start() {
    this.reset();
    this.status = 'running';
  }

  public stop() {
    if (this.status === 'running') {
      this.status = 'idle';
    }
  }

  private reset() {
    this.status = 'idle';
    this.elapsedMs = 0;
    this.stallCount = 0;
    this.collisionCount = 0;
    this.wasStalled = false;
    this.finalResult = undefined;
    this.failureReason = undefined;

    this.objectiveStates.clear();
    this.lesson.objectives.forEach((obj) => {
      this.objectiveStates.set(obj.id, { id: obj.id, status: 'pending', currentHoldMs: 0 });
    });

    this.hintStates.clear();
    if (this.lesson.hints) {
      this.lesson.hints.forEach((h) => {
        this.hintStates.set(h.id, { id: h.id, currentHoldMs: 0, hasTriggered: false });
      });
    }
  }

  public update(dt: number, telemetry: TelemetrySnapshot, events: GameEvent[] = []): void {
    if (this.status !== 'running') return;

    const dtMs = dt * 1000;
    this.elapsedMs += dtMs;

    this.updateStatistics(telemetry, events);
    if (this.checkFailureConditions(telemetry, events)) return;

    const requiredObjectivesDone = this.checkObjectives(telemetry, events, dtMs);
    this.checkHints(telemetry, events, dtMs);

    if (this.shouldSucceed(requiredObjectivesDone)) {
      this.succeedLesson();
    }
  }

  private updateStatistics(telemetry: TelemetrySnapshot, events: GameEvent[]): void {
    if (telemetry.stalled && !this.wasStalled) this.stallCount++;
    this.wasStalled = telemetry.stalled;

    const collisionsInFrame = events.filter((e) => e.type === 'COLLISION').length;
    if (collisionsInFrame > 0) this.collisionCount += collisionsInFrame;
  }

  private checkFailureConditions(telemetry: TelemetrySnapshot, events: GameEvent[]): boolean {
    for (const failCond of this.lesson.failConditions) {
      if (evaluateCondition(failCond, telemetry, events)) {
        this.failLesson('condition_violated');
        return true;
      }
    }
    return false;
  }

  private checkObjectives(
    telemetry: TelemetrySnapshot,
    events: GameEvent[],
    dtMs: number
  ): boolean {
    let requiredObjectivesDone = true;

    this.lesson.objectives.forEach((obj) => {
      const state = this.objectiveStates.get(obj.id);
      if (!state || state.status === 'completed') return;

      const isMet = evaluateCondition(obj.condition, telemetry, events);
      state.currentHoldMs = isMet ? state.currentHoldMs + dtMs : 0;

      const requiredHold = obj.mustHoldForMs || 0;
      if (isMet && state.currentHoldMs >= requiredHold) {
        state.status = 'completed';
        this.callbacks.onObjectiveCompleted(obj.id);
      }

      if (obj.required && state.status !== 'completed') requiredObjectivesDone = false;
    });

    return requiredObjectivesDone;
  }

  private checkHints(telemetry: TelemetrySnapshot, events: GameEvent[], dtMs: number): void {
    if (!this.lesson.hints) return;

    this.lesson.hints.forEach((hint) => {
      const hState = this.hintStates.get(hint.id);
      if (!hState || (hint.once && hState.hasTriggered)) return;

      const isMet = evaluateCondition(hint.trigger, telemetry, events);
      if (isMet) {
        hState.currentHoldMs += dtMs;
        if (hState.currentHoldMs >= hint.delayMs && !hState.hasTriggered) {
          this.callbacks.onHintTriggered(hint.messageKey);
          hState.hasTriggered = true;
        }
      } else {
        hState.currentHoldMs = 0;
        if (!hint.once) hState.hasTriggered = false;
      }
    });
  }

  private shouldSucceed(requiredObjectivesDone: boolean): boolean {
    if (!requiredObjectivesDone) return false;

    if (this.lesson.mode === 'EXAM') {
      const currentScore = calculateScoreValue(this.getScoreInput());
      const passingScore = this.lesson.scoring?.passingScore ?? 0;

      if (currentScore < passingScore) {
        this.failLesson('score_too_low', { score: currentScore, passingScore });
        return false;
      }
    }

    return true;
  }

  private getScoreInput() {
    return {
      lessonId: this.lesson.id,
      elapsedMs: this.elapsedMs,
      stallCount: this.stallCount,
      collisionCount: this.collisionCount,
      scoring: this.lesson.scoring,
    };
  }

  private failLesson(code: string, meta?: FailureMetadata) {
    this.status = 'failed';
    this.failureReason = { code, meta };

    const result = calculateScoreResult(this.getScoreInput());
    result.passed = false;
    this.finalResult = result;

    this.callbacks.onLessonFailed(code);
  }

  private succeedLesson() {
    this.status = 'success';
    this.finalResult = calculateScoreResult(this.getScoreInput());
    this.finalResult.passed = true;
    this.callbacks.onLessonSuccess(this.finalResult);
  }

  public getState(): LessonRuntimeState {
    return {
      status: this.status,
      elapsedMs: this.elapsedMs,
      objectives: new Map(this.objectiveStates),
      result: this.finalResult,
      failureReason: this.failureReason,
      stats: { stallCount: this.stallCount, collisionCount: this.collisionCount },
    };
  }

  public getObjectiveState(id: string): ObjectiveRuntimeState | undefined {
    return this.objectiveStates.get(id);
  }
}
