import { CarConfig } from '../../../config/types';
import { DASHBOARD_CONSTANTS } from '../../constants';

import { Zone } from './GaugeZones';

export const createRpmZones = (config: CarConfig, maxRPM: number): Zone[] => [
  {
    min: 0,
    max: DASHBOARD_CONSTANTS.STALL_ZONE_MAX_RPM,
    color: '#ef4444',
    opacity: 0.3,
    width: 4,
  },
  {
    min: config.engine.idleRPM - 100,
    max: config.engine.idleRPM + 100,
    color: '#22c55e',
    opacity: 0.3,
    width: 4,
  },
  {
    min: config.engine.redlineRPM - DASHBOARD_CONSTANTS.REDLINE_WARNING_OFFSET,
    max: config.engine.redlineRPM,
    color: '#eab308',
    opacity: 0.5,
    width: 6,
  },
  {
    min: config.engine.redlineRPM,
    max: maxRPM,
    color: '#ef4444',
    opacity: 0.8,
    width: 8,
  },
];
