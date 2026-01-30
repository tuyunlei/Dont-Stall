import { EVALUATOR_TESTS } from '../../tests/modules/unit_evaluator';
import { adaptTestsToVitest } from '../testAdapter';

adaptTestsToVitest('Evaluator', EVALUATOR_TESTS);
