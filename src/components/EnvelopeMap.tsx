"use client";

import type { UroflowInputs } from "@/lib/physics/uroflow";
import { flowAtPressureDiameterMlS } from "@/lib/physics/uroflow";

type EnvelopeMapProps = {
  inputs: UroflowInputs;
};

const pressures = [1500, 2500, 3500, 4500, 5500, 6500, 7500, 8500];
const diameters = [2, 3, 4, 5, 6, 7, 8];

export function EnvelopeMap({ inputs }: EnvelopeMapProps) {
  const values = pressures.flatMap((pressure) =>
    diameters.map((diameter) => flowAtPressureDiameterMlS(pressure, diameter, inputs))
  );
  const max = Math.max(...values, 1);

  return (
    <section className="min-w-0 rounded-lg border border-line bg-white p-4 shadow-panel">
      <div className="flex flex-col gap-3 border-b border-line pb-3 md:flex-row md:items-start md:justify-between">
        <div>
          <h2 className="text-lg font-semibold text-ink">Piss Performance Envelope</h2>
          <p className="mt-1 max-w-3xl text-sm leading-5 text-muted">
            Contour-style sweep of bladder pressure versus urethral diameter. Each cell estimates resulting flow under
            the current density, viscosity, length, restriction, and friction settings.
          </p>
        </div>
        <div className="flex items-center gap-2 text-xs font-semibold text-muted">
          <span>Low</span>
          <div className="h-2 w-28 rounded-sm bg-gradient-to-r from-slate-100 via-cyan to-amber" />
          <span>High Q</span>
        </div>
      </div>

      <div className="mt-4 overflow-x-auto">
        <div className="min-w-[640px]">
          <div className="grid grid-cols-[92px_repeat(7,1fr)] gap-1 text-center text-xs font-semibold text-muted">
            <span />
            {diameters.map((diameter) => (
              <span key={diameter}>{diameter} mm</span>
            ))}
          </div>
          <div className="mt-1 grid grid-cols-[92px_repeat(7,1fr)] gap-1">
            {pressures.map((pressure) => (
              <Row key={pressure} pressure={pressure} inputs={inputs} max={max} />
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}

function Row({ pressure, inputs, max }: { pressure: number; inputs: UroflowInputs; max: number }) {
  return (
    <>
      <div className="flex h-12 items-center justify-end pr-2 font-mono text-xs font-semibold text-muted">
        {pressure} Pa
      </div>
      {diameters.map((diameter) => {
        const flow = flowAtPressureDiameterMlS(pressure, diameter, inputs);
        const intensity = flow / max;
        const background = cellColor(intensity);
        return (
          <div
            key={`${pressure}-${diameter}`}
            className="flex h-12 items-center justify-center rounded-md border border-white/70 font-mono text-xs font-semibold text-ink"
            style={{ background }}
            title={`${flow.toFixed(1)} mL/s at ${pressure} Pa and ${diameter} mm`}
          >
            {flow.toFixed(1)}
          </div>
        );
      })}
    </>
  );
}

function cellColor(intensity: number): string {
  const clamped = Math.max(0, Math.min(1, intensity));
  const hue = 190 - clamped * 150;
  const saturation = 35 + clamped * 45;
  const lightness = 94 - clamped * 32;
  return `hsl(${hue}, ${saturation}%, ${lightness}%)`;
}
