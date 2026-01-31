import { LessonResult } from './lessonTypes';

export type LessonRuntimeStatus = 'idle' | 'running' | 'success' | 'failed';
export type ObjectiveStatus = 'pending' | 'completed';

export interface ObjectiveRuntimeState {
  id: string;
  status: ObjectiveStatus;
  currentHoldMs: number;
}

export interface HintRuntimeState {
  id: string;
  currentHoldMs: number;
  hasTriggered: boolean;
}

export interface FailureMetadata {
  score?: number;
  passingScore?: number;
  elapsedMs?: number;
  [key: string]: string | number | boolean | undefined;
}

export interface LessonRuntimeState {
  status: LessonRuntimeStatus;
  elapsedMs: number;
  objectives: Map<string, ObjectiveRuntimeState>;
  result?: LessonResult;
  failureReason?: {
    code: string;
    description?: string;
    meta?: FailureMetadata;
  };
  stats: {
    stallCount: number;
    collisionCount: number;
  };
  activeHint?: string;
}

export interface LessonCallbacks {
  onLessonSuccess: (result: LessonResult) => void;
  onLessonFailed: (reason: string) => void;
  onObjectiveCompleted: (objectiveId: string) => void;
  onHintTriggered: (messageKey: string) => void;
}
