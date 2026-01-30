import { CHASSIS_TESTS } from '../../tests/modules/unit_chassis';
import { adaptTestsToVitest } from '../testAdapter';

adaptTestsToVitest('Chassis', CHASSIS_TESTS);
