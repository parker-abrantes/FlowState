import type { UroflowInputs } from "@/lib/physics/uroflow";

export type ScenarioKey =
  | "healthy"
  | "prostate"
  | "stricture"
  | "weak"
  | "female"
  | "custom";

export type Scenario = {
  key: ScenarioKey;
  label: string;
  description: string;
  inputs: UroflowInputs;
};

export const baseInputs: UroflowInputs = {
  initialVolumeMl: 420,
  bladderCapacityMl: 600,
  bladderPressurePa: 5200,
  urethraDiameterMm: 5.2,
  urethraLengthCm: 18,
  urineDensityKgM3: 1020,
  urineViscosityPaS: 0.0012,
  sphincterRestriction: 0.82,
  useFriction: true
};

export const scenarios: Scenario[] = [
  {
    key: "healthy",
    label: "Healthy young adult",
    description: "Baseline pressure and outlet geometry with moderate sphincter opening.",
    inputs: baseInputs
  },
  {
    key: "prostate",
    label: "Enlarged prostate",
    description: "Lower effective opening and added outlet resistance.",
    inputs: {
      ...baseInputs,
      bladderPressurePa: 5000,
      urethraDiameterMm: 3.8,
      sphincterRestriction: 0.55
    }
  },
  {
    key: "stricture",
    label: "Urethral stricture",
    description: "A narrow lumen strongly reduces flow and extends voiding time.",
    inputs: {
      ...baseInputs,
      urethraDiameterMm: 2.7,
      sphincterRestriction: 0.62
    }
  },
  {
    key: "weak",
    label: "Weak bladder contraction",
    description: "Reduced pressure drive with otherwise similar anatomy.",
    inputs: {
      ...baseInputs,
      bladderPressurePa: 2700,
      sphincterRestriction: 0.78
    }
  },
  {
    key: "female",
    label: "Female anatomy",
    description: "Shorter urethral length and wider outlet assumptions.",
    inputs: {
      ...baseInputs,
      urethraDiameterMm: 6.2,
      urethraLengthCm: 4,
      sphincterRestriction: 0.86
    }
  },
  {
    key: "custom",
    label: "Custom scenario",
    description: "Manual parameter control for sweeps and demonstrations.",
    inputs: baseInputs
  }
];

export function getScenario(key: ScenarioKey): Scenario {
  return scenarios.find((scenario) => scenario.key === key) ?? scenarios[0];
}
