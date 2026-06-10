const sources = [
  {
    modelElement: "Continuity and volume evolution",
    implementation: "Q = A v and dV/dt = -Q for an incompressible fluid volume.",
    source: "Continuity equation",
    url: "https://en.wikipedia.org/wiki/Continuity_equation",
    caveat: "Used as a mass-conservation teaching approximation."
  },
  {
    modelElement: "Exit velocity",
    implementation: "v = sqrt(2 delta P / rho) from a simplified Bernoulli pressure-to-kinetic-energy relation.",
    source: "Bernoulli principle",
    url: "https://en.wikipedia.org/wiki/Bernoulli%27s_principle",
    caveat: "Neglects detailed anatomy, turbulence, and active neuromuscular control."
  },
  {
    modelElement: "Head loss / outlet resistance",
    implementation: "Darcy-Weisbach term dP = 0.5 rho v^2 (1 + f L / D).",
    source: "Darcy-Weisbach equation",
    url: "https://en.wikipedia.org/wiki/Darcy%E2%80%93Weisbach_equation",
    caveat: "Smooth circular conduit assumption; urethra is not a rigid pipe."
  },
  {
    modelElement: "Density and viscosity defaults",
    implementation: "Water-like density and millipascal-second viscosity scale.",
    source: "Viscosity",
    url: "https://en.wikipedia.org/wiki/Viscosity",
    caveat: "Urine composition varies by hydration and solute concentration."
  },
  {
    modelElement: "Uroflowmetry outputs",
    implementation: "Qmax, voiding time, flow-rate curve, remaining volume, and pressure curve.",
    source: "Uroflowmetry convention / clinical context",
    url: "https://en.wikipedia.org/wiki/Uroflowmetry",
    caveat: "Displayed for education only; not a validated medical-device result."
  },
  {
    modelElement: "Repeated measurement motivation",
    implementation: "Home-style repeated curves can reveal variability that a single clinic void may miss.",
    source: "Urodynamic testing context",
    url: "https://en.wikipedia.org/wiki/Urodynamic_testing",
    caveat: "FlowState simulates trends only; it does not collect or interpret patient measurements."
  }
];

export function SourceMatrix() {
  return (
    <section className="min-w-0 rounded-lg border border-line bg-white p-5 shadow-panel">
      <div className="flex flex-col gap-2 border-b border-line pb-4 md:flex-row md:items-end md:justify-between">
        <div>
          <h2 className="text-xl font-semibold text-ink">Source Matrix</h2>
          <p className="mt-2 text-sm leading-6 text-muted">
            Equation and convention references used to anchor the simulator.
          </p>
        </div>
        <span className="rounded-md bg-amber/10 px-3 py-1 text-xs font-semibold uppercase tracking-[0.08em] text-amber">
          Non-clinical
        </span>
      </div>
      <div className="mt-4 overflow-x-auto">
        <table className="w-full min-w-[820px] border-collapse text-left text-sm">
          <thead>
            <tr className="border-b border-line text-xs uppercase tracking-[0.08em] text-muted">
              <th className="py-3 pr-4 font-semibold">Model element</th>
              <th className="px-4 py-3 font-semibold">Implementation</th>
              <th className="px-4 py-3 font-semibold">Source</th>
              <th className="py-3 pl-4 font-semibold">Caveat</th>
            </tr>
          </thead>
          <tbody>
            {sources.map((row) => (
              <tr key={row.modelElement} className="border-b border-line/70 align-top last:border-0">
                <td className="py-3 pr-4 font-semibold text-ink">{row.modelElement}</td>
                <td className="px-4 py-3 leading-5 text-muted">{row.implementation}</td>
                <td className="px-4 py-3">
                  <a className="font-semibold text-teal underline-offset-4 hover:underline" href={row.url}>
                    {row.source}
                  </a>
                </td>
                <td className="py-3 pl-4 leading-5 text-muted">{row.caveat}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  );
}
