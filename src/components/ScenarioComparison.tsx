"use client";

import { scenarios } from "@/lib/scenarios";
import { simulateUroflow } from "@/lib/physics/uroflow";

export function ScenarioComparison() {
  const rows = scenarios
    .filter((scenario) => scenario.key !== "custom")
    .map((scenario) => ({
      ...scenario,
      result: simulateUroflow(scenario.inputs)
    }));
  const maxQ = Math.max(...rows.map((row) => row.result.summary.qmaxMlS), 1);

  return (
    <section className="rounded-lg border border-line bg-white p-4 shadow-panel">
      <div className="border-b border-line pb-3">
        <h2 className="text-lg font-semibold text-ink">Advanced Mode: Condition Comparison</h2>
        <p className="mt-1 text-sm leading-5 text-muted">
          Presets show how geometry and pressure assumptions shift Qmax and emptying time.
        </p>
      </div>
      <div className="mt-4 space-y-3">
        {rows.map((row) => (
          <article
            key={row.key}
            className="grid min-w-0 grid-cols-[minmax(0,1fr)] gap-3 rounded-md border border-line bg-lab p-3 md:grid-cols-[180px_minmax(0,1fr)_140px]"
          >
            <div>
              <h3 className="text-sm font-semibold text-ink">{row.label}</h3>
              <p className="mt-1 text-xs leading-4 text-muted">{row.description}</p>
            </div>
            <div className="flex items-center">
              <div className="h-2 w-full rounded-sm bg-white">
                <div
                  className="h-2 rounded-sm bg-teal"
                  style={{ width: `${Math.max(4, (row.result.summary.qmaxMlS / maxQ) * 100)}%` }}
                />
              </div>
            </div>
            <div className="grid grid-cols-2 gap-2 font-mono text-xs">
              <span>
                <b className="block text-ink">{row.result.summary.qmaxMlS.toFixed(1)}</b>
                <span className="text-muted">Qmax</span>
              </span>
              <span>
                <b className="block text-ink">{row.result.summary.totalTimeS.toFixed(1)}</b>
                <span className="text-muted">seconds</span>
              </span>
            </div>
          </article>
        ))}
      </div>
    </section>
  );
}
