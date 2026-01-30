import { RUNTIME_TESTS } from '../../tests/modules/unit_lesson_runtime';
import { adaptTestsToVitest } from '../testAdapter';

adaptTestsToVitest('LessonRuntime', RUNTIME_TESTS);
