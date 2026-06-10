import assert from "node:assert/strict";
import { baseInputs, getScenario } from "../src/lib/scenarios";
import { simulateUroflow, toSI } from "../src/lib/physics/uroflow";

function test(name: string, run: () => void) {
  run();
  console.log(`ok - ${name}`);
}

test("unit conversions preserve SI scale", () => {
  const si = toSI(baseInputs);
  assert.ok(Math.abs(si.initialVolumeM3 - 0.00042) < 1e-12);
  assert.ok(Math.abs(si.urethraDiameterM - 0.0052) < 1e-12);
  assert.ok(Math.abs(si.urethraLengthM - 0.18) < 1e-12);
});

test("emptying stops without negative volume", () => {
  const result = simulateUroflow(baseInputs);
  assert.ok(result.summary.finalVolumeMl >= 0);
  assert.ok(result.points.every((point) => point.volumeMl >= 0));
});

test("higher pressure increases Qmax", () => {
  const low = simulateUroflow({ ...baseInputs, bladderPressurePa: 2400 });
  const high = simulateUroflow({ ...baseInputs, bladderPressurePa: 7200 });
  assert.ok(high.summary.qmaxMlS > low.summary.qmaxMlS);
});

test("smaller urethral diameter increases emptying time", () => {
  const wide = simulateUroflow({ ...baseInputs, urethraDiameterMm: 6.5 });
  const narrow = simulateUroflow({ ...baseInputs, urethraDiameterMm: 3 });
  assert.ok(narrow.summary.totalTimeS > wide.summary.totalTimeS);
});

test("sphincter restriction of zero produces no flow", () => {
  const result = simulateUroflow({ ...baseInputs, sphincterRestriction: 0 });
  assert.equal(result.summary.qmaxMlS, 0);
});

test("female anatomy preset empties faster than comparable long-urethra baseline", () => {
  const female = getScenario("female").inputs;
  const longUrethra = simulateUroflow({ ...female, urethraLengthCm: 18 });
  const shortUrethra = simulateUroflow(female);
  assert.ok(shortUrethra.summary.totalTimeS < longUrethra.summary.totalTimeS);
});
