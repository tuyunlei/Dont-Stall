import { app } from './en-US/app';
import { courses } from './en-US/courses';
import { dashboard } from './en-US/dashboard';
import { levels } from './en-US/levels';
import { sandbox } from './en-US/sandbox';
import { tests } from './en-US/tests';

export const enUS = {
  ...app,
  ...dashboard,
  ...sandbox,
  ...levels,
  ...tests,
  ...courses,
};
