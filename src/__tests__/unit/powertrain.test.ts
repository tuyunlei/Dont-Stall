import { POWERTRAIN_TESTS } from '../../tests/modules/unit_powertrain';
import { adaptTestsToVitest } from '../testAdapter';

adaptTestsToVitest('Powertrain', POWERTRAIN_TESTS);
