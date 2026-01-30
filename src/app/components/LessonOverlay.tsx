import React from 'react';

import { LessonRuntimeState } from '../../game/lessonRuntime';
import { LessonDefinition } from '../../game/lessonTypes';

import { HintBubble } from './lesson/HintBubble';
import { ObjectivesPanel } from './lesson/ObjectivesPanel';
import { SuccessModal } from './lesson/SuccessModal';

interface LessonOverlayProps {
  lesson: LessonDefinition;
  state: LessonRuntimeState;
  activeHint: string | null;
  onRetry: () => void;
  onExit: () => void;
}

export const LessonOverlay: React.FC<LessonOverlayProps> = ({
  lesson,
  state,
  activeHint,
  onRetry,
  onExit,
}) => {
  const { status, objectives, result, failureReason } = state;
  const isSuccess = status === 'success';
  const isFailed = status === 'failed';
  const isEnded = isSuccess || isFailed;

  return (
    <div className="absolute inset-0 pointer-events-none flex flex-col justify-between p-4 z-10">
      {!isSuccess && (
        <ObjectivesPanel
          lessonTitleKey={lesson.titleKey}
          objectives={lesson.objectives}
          objectiveStates={objectives}
          isFailed={isFailed}
          failureReason={failureReason}
          onRetry={onRetry}
          onExit={onExit}
        />
      )}

      {activeHint && !isEnded && <HintBubble messageKey={activeHint} />}

      {isSuccess && result && (
        <SuccessModal
          lessonTitleKey={lesson.titleKey}
          result={result}
          onRetry={onRetry}
          onExit={onExit}
        />
      )}
    </div>
  );
};
