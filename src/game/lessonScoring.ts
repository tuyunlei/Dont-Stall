import { SCORING_CONSTANTS } from './constants';
import { LessonResult, ScoringDefinition } from './lessonTypes';

interface ScoreInput {
  lessonId: string;
  elapsedMs: number;
  stallCount: number;
  collisionCount: number;
  scoring?: ScoringDefinition;
}

export const calculateScoreValue = (input: ScoreInput): number => {
  const cfg: ScoringDefinition = input.scoring || { baseScore: 100 };

  let score = cfg.baseScore;
  const minScore = cfg.minScore ?? 0;

  if (cfg.stallPenalty) {
    score -= input.stallCount * cfg.stallPenalty;
  }

  if (cfg.collisionPenalty) {
    score -= input.collisionCount * cfg.collisionPenalty;
  }

  if (cfg.timePenaltyPerSecond) {
    const benchmark = (cfg.benchmarkTimeSeconds ?? 0) * 1000;
    if (input.elapsedMs > benchmark) {
      const overtimeSec = (input.elapsedMs - benchmark) / 1000;
      score -= overtimeSec * cfg.timePenaltyPerSecond;
    }
  }

  return Math.max(minScore, Math.round(score));
};

export const calculateScoreResult = (input: ScoreInput): LessonResult => {
  const score = calculateScoreValue(input);

  let grade: 'S' | 'A' | 'B' | 'C' | 'D' = 'C';
  if (score >= SCORING_CONSTANTS.GRADE_S_THRESHOLD) grade = 'S';
  else if (score >= SCORING_CONSTANTS.GRADE_A_THRESHOLD) grade = 'A';
  else if (score >= SCORING_CONSTANTS.GRADE_B_THRESHOLD) grade = 'B';
  else if (score >= SCORING_CONSTANTS.GRADE_C_THRESHOLD) grade = 'C';
  else grade = 'D';

  return {
    lessonId: input.lessonId,
    score,
    grade,
    elapsedMs: input.elapsedMs,
    stallCount: input.stallCount,
    collisionCount: input.collisionCount,
    passed: true,
  };
};
