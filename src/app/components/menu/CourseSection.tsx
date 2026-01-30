import React from 'react';

import { LessonDefinition, CourseCategory, CourseDefinition } from '../../../game/lessonTypes';
import { GameProgress } from '../../../game/progress';
import { useLanguage } from '../../contexts/LanguageContext';

import { LessonCard } from './LessonCard';
import { getTheme } from './lessonCardStyles';

interface CourseSectionProps {
  course: CourseDefinition;
  progress: GameProgress;
  activeLessonId: string | undefined;
  onStartLesson: (lesson: LessonDefinition) => void;
}

export const CourseSection: React.FC<CourseSectionProps> = ({
  course,
  progress,
  activeLessonId,
  onStartLesson,
}) => {
  const { t } = useLanguage();
  const isExam = course.category === CourseCategory.SUBJECT_2_EXAM;
  const theme = getTheme(isExam);

  return (
    <div className="mb-10 animate-fade-in">
      <h3
        className={`text-xs font-bold uppercase tracking-widest mb-4 flex items-center gap-2 ${theme.header}`}
      >
        <span className={`w-2 h-2 rounded-full ${theme.dot} animate-pulse`}></span>
        {t(course.titleKey)}
        <span className="text-slate-400 font-normal normal-case ml-2">
          - {t(course.descriptionKey)}
        </span>
      </h3>
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {course.lessons.map((lesson) => (
          <LessonCard
            key={lesson.id}
            lesson={lesson}
            status={progress[lesson.id]?.status || 'LOCKED'}
            isActive={activeLessonId === lesson.id}
            theme={theme}
            onClick={() => onStartLesson(lesson)}
          />
        ))}
      </div>
    </div>
  );
};
