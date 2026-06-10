"use client";

import { useMemo, useState } from "react";
import { Gauge, Timer, Waves, Wind, Droplets } from "lucide-react";
import { ChartPanel } from "@/components/ChartPanel";
import { EducationPanel } from "@/components/EducationPanel";
import { EnvelopeMap } from "@/components/EnvelopeMap";
import { MetricCard } from "@/components/MetricCard";
import { ParameterPanel } from "@/components/ParameterPanel";
import { ScenarioComparison } from "@/components/ScenarioComparison";
import { SourceMatrix } from "@/components/SourceMatrix";
import { getScenario, scenarios, type ScenarioKey } from "@/lib/scenarios";
import { simulateUroflow, type SimulationPoint, type UroflowInputs } from "@/lib/physics/uroflow";

export function FlowStateApp() {
  const [scenarioKey, setScenarioKey] = useState<ScenarioKey>("healthy");
  const [inputs, setInputs] = useState<UroflowInputs>(getScenario("healthy").inputs);
  const [cursorS, setCursorS] = useState(0);

  const simulation = useMemo(() => simulateUroflow(inputs), [inputs]);
  const currentPoint = useMemo(
    () => findPointAtTime(simulation.points, cursorS),
    [cursorS, simulation.points]
  );

  function handleScenarioChange(key: ScenarioKey) {
    const next = getScenario(key);
    setScenarioKey(key);
    setInputs(next.inputs);
    setCursorS(0);
  }

  function handleInputChange(key: keyof UroflowInputs, value: number | boolean) {
    setScenarioKey("custom");
    setInputs((current) => ({ ...current, [key]: value }));
  }

  const scenario = scenarios.find((item) => item.key === scenarioKey) ?? scenarios[0];
  const total = simulation.summary.totalTimeS;

  return (
    <main className="mx-auto w-full max-w-[1600px] overflow-x-hidden px-3 py-5 sm:px-6 lg:px-8">
      <header className="mb-5 rounded-lg border border-line bg-white px-5 py-4 shadow-panel">
        <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
          <div>
            <div className="flex items-center gap-3">
              <div className="grid size-10 place-items-center rounded-md bg-ink text-white">
                <Droplets size={21} />
              </div>
              <div>
                <h1 className="text-2xl font-semibold text-ink">FlowState</h1>
                <p className="text-sm font-medium text-muted">Bladder emptying digital twin</p>
              </div>
            </div>
          </div>
          <div className="grid gap-2 text-sm md:max-w-2xl md:grid-cols-[1fr_auto] md:items-center">
            <p className="leading-5 text-muted">
              Physics-based uroflowmetry simulator for fluid mechanics, biomechanics, lower urinary tract disorder
              intuition, and non-invasive monitoring research education.
            </p>
            <span className="w-fit max-w-full rounded-md border border-amber/30 bg-amber/10 px-3 py-2 text-xs font-semibold uppercase tracking-[0.08em] text-amber">
              Educational model
            </span>
          </div>
        </div>
      </header>

      <div className="grid min-w-0 grid-cols-[minmax(0,1fr)] gap-5 lg:grid-cols-[360px_minmax(0,1fr)]">
        <ParameterPanel
          inputs={inputs}
          scenario={scenarioKey}
          cursorS={cursorS}
          maxCursorS={total}
          onScenarioChange={handleScenarioChange}
          onInputChange={handleInputChange}
          onCursorChange={setCursorS}
          onReset={() => handleScenarioChange("healthy")}
        />

        <div className="min-w-0 space-y-5">
          <section className="rounded-lg border border-line bg-white p-4 shadow-panel">
            <div className="flex flex-col gap-3 border-b border-line pb-4 md:flex-row md:items-start md:justify-between">
              <div>
                <p className="text-xs font-semibold uppercase tracking-[0.08em] text-muted">Active scenario</p>
                <h2 className="mt-1 text-xl font-semibold text-ink">{scenario.label}</h2>
                <p className="mt-1 text-sm leading-5 text-muted">{scenario.description}</p>
              </div>
              <div className="grid grid-cols-3 gap-3 text-right font-mono text-xs text-muted">
                <span>
                  <b className="block text-base text-ink">{simulation.points.length}</b>
                  samples
                </span>
                <span>
                  <b className="block text-base text-ink">{simulation.summary.averageFlowMlS.toFixed(1)}</b>
                  avg mL/s
                </span>
                <span>
                  <b className="block text-base text-ink">{currentPoint.reynolds.toFixed(0)}</b>
                  Re
                </span>
              </div>
            </div>

            <div className="mt-4 grid min-w-0 grid-cols-[minmax(0,1fr)] gap-3 sm:grid-cols-2 xl:grid-cols-5">
              <MetricCard
                label="Current Flow Rate"
                value={currentPoint.flowMlS.toFixed(1)}
                unit="mL/s"
                detail={`At t = ${currentPoint.timeS.toFixed(1)} s on the uroflow curve.`}
                icon={Waves}
                accent="teal"
              />
              <MetricCard
                label="Current Velocity"
                value={currentPoint.velocityMS.toFixed(2)}
                unit="m/s"
                detail="Exit speed from Bernoulli plus selected loss model."
                icon={Wind}
                accent="cyan"
              />
              <MetricCard
                label="Current Bladder Volume"
                value={currentPoint.volumeMl.toFixed(0)}
                unit="mL"
                detail="Integrated remaining volume after cumulative outflow."
                icon={Droplets}
                accent="amber"
              />
              <MetricCard
                label="Total Time to Empty"
                value={simulation.summary.totalTimeS.toFixed(1)}
                unit="s"
                detail={`Final residual estimate ${simulation.summary.finalVolumeMl.toFixed(1)} mL.`}
                icon={Timer}
                accent="danger"
              />
              <MetricCard
                label="Peak Flow Rate"
                value={simulation.summary.qmaxMlS.toFixed(1)}
                unit="Qmax"
                detail={`Peak velocity ${simulation.summary.peakVelocityMS.toFixed(2)} m/s.`}
                icon={Gauge}
                accent="teal"
              />
            </div>
          </section>

          <section className="grid min-w-0 grid-cols-[minmax(0,1fr)] gap-5 xl:grid-cols-2">
            <ChartPanel
              title="Flow Rate vs Time"
              subtitle="Uroflowmetry curve predicted by the digital twin."
              data={simulation.points}
              dataKey="flowMlS"
              unit="mL/s"
              color="#0f9f9a"
              area
            />
            <ChartPanel
              title="Bladder Volume vs Time"
              subtitle="Remaining volume integrated from dV/dt = -Q."
              data={simulation.points}
              dataKey="volumeMl"
              unit="mL"
              color="#d79325"
            />
            <ChartPanel
              title="Pressure vs Time"
              subtitle="Elastic pressure-vessel decay during emptying."
              data={simulation.points}
              dataKey="pressurePa"
              unit="Pa"
              color="#c6514a"
            />
            <ChartPanel
              title="Velocity vs Time"
              subtitle="Exit velocity after Bernoulli and optional head loss."
              data={simulation.points}
              dataKey="velocityMS"
              unit="m/s"
              color="#2cb7d1"
            />
          </section>

          <ScenarioComparison />
          <EnvelopeMap inputs={inputs} />
          <EducationPanel />
          <SourceMatrix />
        </div>
      </div>
    </main>
  );
}

function findPointAtTime(points: SimulationPoint[], cursorS: number): SimulationPoint {
  if (!points.length) {
    return {
      timeS: 0,
      volumeMl: 0,
      pressurePa: 0,
      velocityMS: 0,
      flowMlS: 0,
      reynolds: 0,
      frictionFactor: 0
    };
  }

  return points.reduce((closest, point) =>
    Math.abs(point.timeS - cursorS) < Math.abs(closest.timeS - cursorS) ? point : closest
  );
}
