export interface LessonCardTheme {
  header: string;
  dot: string;
  card: string;
  cardLocked: string;
  ring: string;
  title: string;
  titleLocked: string;
  desc: string;
  descLocked: string;
  tag: string;
  border: string;
}

const EXAM_THEME: LessonCardTheme = {
  header: 'text-red-500 dark:text-red-400',
  dot: 'bg-red-500',
  card: 'bg-red-50 dark:bg-red-900/10 border-red-200 dark:border-red-900/50 hover:bg-red-100 dark:hover:bg-red-900/30 hover:border-red-300 dark:hover:border-red-700',
  cardLocked:
    'opacity-50 bg-slate-100 dark:bg-slate-800 border-slate-200 dark:border-slate-700 cursor-not-allowed grayscale',
  ring: 'ring-red-500',
  title: 'text-slate-800 dark:text-red-100',
  titleLocked: 'text-slate-500',
  desc: 'text-slate-600 dark:text-red-200/70',
  descLocked: 'text-slate-400',
  tag: 'bg-red-100 dark:bg-red-900/50 text-red-700 dark:text-red-300',
  border: 'border-red-200 dark:border-red-800/30',
};

const REGULAR_THEME: LessonCardTheme = {
  header: 'text-blue-500 dark:text-blue-400',
  dot: 'bg-blue-500',
  card: 'bg-blue-50 dark:bg-blue-900/20 border-blue-200 dark:border-blue-900/50 hover:bg-blue-100 dark:hover:bg-blue-900/40 hover:border-blue-300 dark:hover:border-blue-700',
  cardLocked:
    'opacity-50 bg-slate-100 dark:bg-slate-800 border-slate-200 dark:border-slate-700 cursor-not-allowed grayscale',
  ring: 'ring-blue-500',
  title: 'text-slate-800 dark:text-blue-100',
  titleLocked: 'text-slate-500',
  desc: 'text-slate-600 dark:text-blue-200/70',
  descLocked: 'text-slate-400',
  tag: 'bg-white/50 dark:bg-black/20 text-blue-700 dark:text-blue-300',
  border: 'border-blue-200 dark:border-blue-800/30',
};

export const getTheme = (isExam: boolean): LessonCardTheme => (isExam ? EXAM_THEME : REGULAR_THEME);
