import { adaptTestsToVitest } from '../testAdapter';
import { RUNTIME_TESTS } from '../../tests/modules/unit_lesson_runtime';

adaptTestsToVitest('LessonRuntime', RUNTIME_TESTS);
