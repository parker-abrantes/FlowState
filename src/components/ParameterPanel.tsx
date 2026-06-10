"use client";

import { Activity, RotateCcw, SlidersHorizontal } from "lucide-react";
import type { ScenarioKey } from "@/lib/scenarios";
import { scenarios } from "@/lib/scenarios";
import type { UroflowInputs } from "@/lib/physics/uroflow";

type ParameterPanelProps = {
  inputs: UroflowInputs;
  scenario: ScenarioKey;
  cursorS: number;
  maxCursorS: number;
  onScenarioChange: (key: ScenarioKey) => void;
  onInputChange: (key: keyof UroflowInputs, value: number | boolean) => void;
  onCursorChange: (value: number) => void;
  onReset: () => void;
};

const numericFields: Array<{
  key: keyof UroflowInputs;
  label: string;
  unit: string;
  min: number;
  max: number;
  step: number;
}> = [
  { key: "initialVolumeMl", label: "Initial bladder volume", unit: "mL", min: 50, max: 900, step: 10 },
  { key: "bladderCapacityMl", label: "Bladder capacity", unit: "mL", min: 200, max: 1000, step: 10 },
  { key: "bladderPressurePa", label: "Bladder pressure", unit: "Pa", min: 500, max: 10000, step: 100 },
  { key: "urethraDiameterMm", label: "Urethra diameter", unit: "mm", min: 1, max: 9, step: 0.1 },
  { key: "urethraLengthCm", label: "Urethra length", unit: "cm", min: 2, max: 30, step: 0.5 },
  { key: "urineDensityKgM3", label: "Urine density", unit: "kg/m3", min: 990, max: 1060, step: 1 },
  { key: "urineViscosityPaS", label: "Urine viscosity", unit: "Pa*s", min: 0.0007, max: 0.003, step: 0.0001 },
  { key: "sphincterRestriction", label: "Sphincter opening", unit: "0-1", min: 0, max: 1, step: 0.01 }
];

export function ParameterPanel({
  inputs,
  scenario,
  cursorS,
  maxCursorS,
  onScenarioChange,
  onInputChange,
  onCursorChange,
  onReset
}: ParameterPanelProps) {
  return (
    <aside className="min-w-0 overflow-hidden rounded-lg border border-line bg-white p-4 shadow-panel lg:sticky lg:top-5 lg:max-h-[calc(100vh-40px)] lg:overflow-auto">
      <div className="flex items-center justify-between gap-3 border-b border-line pb-4">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.08em] text-muted">Input rail</p>
          <h2 className="mt-1 text-lg font-semibold text-ink">Simulation controls</h2>
        </div>
        <SlidersHorizontal className="hidden text-teal sm:block" size={22} />
      </div>

      <label className="mt-4 block text-sm font-semibold text-ink" htmlFor="scenario">
        Scenario
      </label>
      <select
        id="scenario"
        value={scenario}
        onChange={(event) => onScenarioChange(event.target.value as ScenarioKey)}
        className="mt-2 w-full rounded-md border border-line bg-lab px-3 py-2 text-sm font-medium text-ink outline-none transition focus:border-teal focus:ring-2 focus:ring-teal/20"
      >
        {scenarios.map((item) => (
          <option key={item.key} value={item.key}>
            {item.label}
          </option>
        ))}
      </select>

      <div className="mt-5 space-y-4">
        {numericFields.map((field) => {
          const value = inputs[field.key];
          return (
            <div key={field.key}>
              <div className="flex min-w-0 flex-col items-start justify-between gap-1 sm:flex-row sm:items-center sm:gap-3">
                <label className="min-w-0 text-sm font-semibold text-ink" htmlFor={field.key}>
                  {field.label}
                </label>
                <span className="shrink-0 font-mono text-xs text-muted">
                  {typeof value === "number" ? value.toFixed(field.step < 0.01 ? 4 : field.step < 1 ? 2 : 0) : value}{" "}
                  {field.unit}
                </span>
              </div>
              <input
                id={field.key}
                type="range"
                min={field.min}
                max={field.max}
                step={field.step}
                value={typeof value === "number" ? value : 0}
                onChange={(event) => onInputChange(field.key, Number(event.target.value))}
                className="control-range mt-2 accent-teal"
              />
            </div>
          );
        })}
      </div>

      <label className="mt-5 flex items-center justify-between gap-4 rounded-md border border-line bg-lab px-3 py-3 text-sm font-semibold text-ink">
        Darcy-Weisbach loss
        <input
          type="checkbox"
          checked={inputs.useFriction}
          onChange={(event) => onInputChange("useFriction", event.target.checked)}
          className="size-4 accent-teal"
        />
      </label>

      <div className="mt-5 rounded-md border border-line bg-lab p-3">
        <div className="flex items-center justify-between gap-3">
          <span className="text-sm font-semibold text-ink">Time cursor</span>
          <span className="font-mono text-xs text-muted">{cursorS.toFixed(1)} s</span>
        </div>
        <input
          type="range"
          min={0}
          max={Math.max(0.1, maxCursorS)}
          step={0.1}
          value={Math.min(cursorS, maxCursorS)}
          onChange={(event) => onCursorChange(Number(event.target.value))}
          className="control-range mt-2 accent-cyan"
        />
      </div>

      <div className="mt-5 grid min-w-0 grid-cols-2 gap-2">
        <button
          type="button"
          onClick={onReset}
          className="inline-flex items-center justify-center gap-2 rounded-md border border-line bg-white px-3 py-2 text-sm font-semibold text-ink transition hover:border-teal hover:text-teal"
        >
          <RotateCcw size={16} />
          Reset
        </button>
        <a
          href="#physics"
          className="inline-flex items-center justify-center gap-2 rounded-md bg-ink px-3 py-2 text-sm font-semibold text-white transition hover:bg-teal"
        >
          <Activity size={16} />
          Theory
        </a>
      </div>
    </aside>
  );
}
