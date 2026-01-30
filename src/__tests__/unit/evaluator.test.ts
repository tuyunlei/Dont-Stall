import { adaptTestsToVitest } from '../testAdapter';
import { EVALUATOR_TESTS } from '../../tests/modules/unit_evaluator';

adaptTestsToVitest('Evaluator', EVALUATOR_TESTS);
