export type UroflowInputs = {
  initialVolumeMl: number;
  bladderCapacityMl: number;
  bladderPressurePa: number;
  urethraDiameterMm: number;
  urethraLengthCm: number;
  urineDensityKgM3: number;
  urineViscosityPaS: number;
  sphincterRestriction: number;
  useFriction: boolean;
};

export type SimulationPoint = {
  timeS: number;
  volumeMl: number;
  pressurePa: number;
  velocityMS: number;
  flowMlS: number;
  reynolds: number;
  frictionFactor: number;
};

export type SimulationSummary = {
  totalTimeS: number;
  qmaxMlS: number;
  peakVelocityMS: number;
  finalVolumeMl: number;
  averageFlowMlS: number;
};

export type SimulationResult = {
  points: SimulationPoint[];
  summary: SimulationSummary;
};

export type SIInputs = {
  initialVolumeM3: number;
  bladderCapacityM3: number;
  bladderPressurePa: number;
  urethraDiameterM: number;
  urethraLengthM: number;
  urineDensityKgM3: number;
  urineViscosityPaS: number;
  sphincterRestriction: number;
  useFriction: boolean;
};

const ML_TO_M3 = 1e-6;
const MM_TO_M = 1e-3;
const CM_TO_M = 1e-2;
const M3_TO_ML = 1e6;

export function toSI(inputs: UroflowInputs): SIInputs {
  return {
    initialVolumeM3: Math.max(0, inputs.initialVolumeMl) * ML_TO_M3,
    bladderCapacityM3: Math.max(0, inputs.bladderCapacityMl) * ML_TO_M3,
    bladderPressurePa: Math.max(0, inputs.bladderPressurePa),
    urethraDiameterM: Math.max(0, inputs.urethraDiameterMm) * MM_TO_M,
    urethraLengthM: Math.max(0, inputs.urethraLengthCm) * CM_TO_M,
    urineDensityKgM3: Math.max(1, inputs.urineDensityKgM3),
    urineViscosityPaS: Math.max(1e-6, inputs.urineViscosityPaS),
    sphincterRestriction: clamp(inputs.sphincterRestriction, 0, 1),
    useFriction: inputs.useFriction
  };
}

export function bladderPressureAtVolume(volumeM3: number, initialVolumeM3: number, pressure0Pa: number): number {
  if (volumeM3 <= 0 || initialVolumeM3 <= 0 || pressure0Pa <= 0) {
    return 0;
  }

  // Elastic bladder approximation: pressure decays as the bladder relaxes during emptying.
  return Math.max(0, pressure0Pa * Math.pow(clamp(volumeM3 / initialVolumeM3, 0, 1), 1.15));
}

export function effectiveAreaM2(diameterM: number, sphincterRestriction: number): number {
  // Continuity uses the available outlet area. Restriction scales the circular urethral area.
  return Math.PI * Math.pow(Math.max(0, diameterM), 2) * 0.25 * clamp(sphincterRestriction, 0, 1);
}

export function reynoldsNumber(velocityMS: number, densityKgM3: number, diameterM: number, viscosityPaS: number): number {
  if (velocityMS <= 0 || diameterM <= 0 || viscosityPaS <= 0) {
    return 0;
  }
  return (densityKgM3 * velocityMS * diameterM) / viscosityPaS;
}

export function darcyFrictionFactor(reynolds: number): number {
  if (reynolds <= 0) {
    return 0;
  }
  if (reynolds < 2300) {
    return 64 / reynolds;
  }
  // Blasius smooth-pipe approximation for turbulent educational modeling.
  return 0.3164 / Math.pow(reynolds, 0.25);
}

export function velocityFromPressure(pressurePa: number, si: SIInputs): { velocityMS: number; reynolds: number; frictionFactor: number } {
  if (pressurePa <= 0 || si.urethraDiameterM <= 0 || si.sphincterRestriction <= 0) {
    return { velocityMS: 0, reynolds: 0, frictionFactor: 0 };
  }

  if (!si.useFriction || si.urethraLengthM <= 0) {
    // Bernoulli approximation: pressure energy becomes kinetic energy, v = sqrt(2 dP / rho).
    const velocityMS = Math.sqrt((2 * pressurePa) / si.urineDensityKgM3);
    const reynolds = reynoldsNumber(velocityMS, si.urineDensityKgM3, si.urethraDiameterM, si.urineViscosityPaS);
    return { velocityMS, reynolds, frictionFactor: darcyFrictionFactor(reynolds) };
  }

  let frictionFactor = 0.03;
  let velocityMS = 0;
  let reynolds = 0;
  const lengthRatio = si.urethraLengthM / si.urethraDiameterM;

  for (let i = 0; i < 8; i += 1) {
    // Darcy-Weisbach augments Bernoulli with pipe loss: dP = 0.5 rho v^2 (1 + f L / D).
    velocityMS = Math.sqrt((2 * pressurePa) / (si.urineDensityKgM3 * (1 + frictionFactor * lengthRatio)));
    reynolds = reynoldsNumber(velocityMS, si.urineDensityKgM3, si.urethraDiameterM, si.urineViscosityPaS);
    frictionFactor = darcyFrictionFactor(reynolds);
  }

  return { velocityMS, reynolds, frictionFactor };
}

export function simulateUroflow(inputs: UroflowInputs, dtS = 0.05, maxTimeS = 180): SimulationResult {
  const si = toSI(inputs);
  const outletAreaM2 = effectiveAreaM2(si.urethraDiameterM, si.sphincterRestriction);
  let volumeM3 = Math.min(si.initialVolumeM3, Math.max(si.bladderCapacityM3, si.initialVolumeM3));
  let timeS = 0;
  const points: SimulationPoint[] = [];

  if (volumeM3 <= 0 || outletAreaM2 <= 0 || si.bladderPressurePa <= 0) {
    const point = makePoint(timeS, volumeM3, 0, 0, 0, 0, 0);
    return {
      points: [point],
      summary: summarize([point], inputs.initialVolumeMl)
    };
  }

  while (timeS <= maxTimeS && volumeM3 > 0.5 * ML_TO_M3) {
    const pressurePa = bladderPressureAtVolume(volumeM3, si.initialVolumeM3, si.bladderPressurePa);
    const { velocityMS, reynolds, frictionFactor } = velocityFromPressure(pressurePa, si);
    // Continuity: volumetric flow is cross-sectional area times outlet velocity, Q = A v.
    const flowM3S = outletAreaM2 * velocityMS;
    const flowMlS = flowM3S * M3_TO_ML;

    points.push(makePoint(timeS, volumeM3, pressurePa, velocityMS, flowMlS, reynolds, frictionFactor));

    if (flowM3S < 0.02 * ML_TO_M3) {
      break;
    }

    // Explicit Euler integration of bladder volume: dV/dt = -Q.
    volumeM3 = Math.max(0, volumeM3 - flowM3S * dtS);
    timeS += dtS;
  }

  const last = points.at(-1);
  if (last && last.volumeMl > 0.5 && last.timeS !== timeS) {
    points.push(makePoint(timeS, volumeM3, 0, 0, 0, 0, 0));
  }

  return {
    points,
    summary: summarize(points, inputs.initialVolumeMl)
  };
}

export function flowAtPressureDiameterMlS(
  pressurePa: number,
  diameterMm: number,
  base: UroflowInputs
): number {
  const si = toSI({ ...base, bladderPressurePa: pressurePa, urethraDiameterMm: diameterMm });
  const area = effectiveAreaM2(si.urethraDiameterM, si.sphincterRestriction);
  const { velocityMS } = velocityFromPressure(pressurePa, si);
  return area * velocityMS * M3_TO_ML;
}

function makePoint(
  timeS: number,
  volumeM3: number,
  pressurePa: number,
  velocityMS: number,
  flowMlS: number,
  reynolds: number,
  frictionFactor: number
): SimulationPoint {
  return {
    timeS: round(timeS, 2),
    volumeMl: round(Math.max(0, volumeM3 * M3_TO_ML), 2),
    pressurePa: round(pressurePa, 2),
    velocityMS: round(velocityMS, 3),
    flowMlS: round(Math.max(0, flowMlS), 2),
    reynolds: round(reynolds, 0),
    frictionFactor: round(frictionFactor, 4)
  };
}

function summarize(points: SimulationPoint[], initialVolumeMl: number): SimulationSummary {
  const last = points.at(-1);
  const totalTimeS = last?.timeS ?? 0;
  const qmaxMlS = Math.max(...points.map((point) => point.flowMlS), 0);
  const peakVelocityMS = Math.max(...points.map((point) => point.velocityMS), 0);
  const finalVolumeMl = last?.volumeMl ?? initialVolumeMl;
  const voidedMl = Math.max(0, initialVolumeMl - finalVolumeMl);

  return {
    totalTimeS: round(totalTimeS, 2),
    qmaxMlS: round(qmaxMlS, 2),
    peakVelocityMS: round(peakVelocityMS, 3),
    finalVolumeMl: round(finalVolumeMl, 2),
    averageFlowMlS: totalTimeS > 0 ? round(voidedMl / totalTimeS, 2) : 0
  };
}

function round(value: number, decimals: number): number {
  const factor = 10 ** decimals;
  return Math.round(value * factor) / factor;
}

function clamp(value: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, Number.isFinite(value) ? value : min));
}
