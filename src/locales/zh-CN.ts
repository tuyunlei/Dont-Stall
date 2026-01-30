import { app } from './zh-CN/app';
import { courses } from './zh-CN/courses';
import { dashboard } from './zh-CN/dashboard';
import { levels } from './zh-CN/levels';
import { sandbox } from './zh-CN/sandbox';
import { tests } from './zh-CN/tests';

export const zhCN = {
  ...app,
  ...dashboard,
  ...sandbox,
  ...levels,
  ...tests,
  ...courses,
};
