export interface ChassisForces {
  driveForce: number;
  effectiveLongitudinalMass: number;
  brakeTorqueFront: number;
  brakeTorqueRear: number;
}

export interface LoadDistribution {
  Fz_f: number;
  Fz_r: number;
  weightLong: number;
}

export interface TireForcesResult {
  Fx_f: number;
  Fy_f: number;
  Fx_r: number;
  Fy_r: number;
}

export interface MotionResult {
  vx: number;
  vy: number;
  r: number;
  ax: number;
  ay: number;
}
