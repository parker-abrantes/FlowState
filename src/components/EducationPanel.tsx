const physicsNotes = [
  {
    title: "Conservation of mass",
    body: "The model treats urine as nearly incompressible, so the remaining bladder volume changes by the volumetric flow leaving the outlet: dV/dt = -Q."
  },
  {
    title: "Bernoulli's equation",
    body: "The pressure difference between bladder and outlet is converted into kinetic energy, giving v = sqrt(2 delta P / rho) before loss terms are applied."
  },
  {
    title: "Pressure-driven flow",
    body: "Higher detrusor pressure raises exit velocity and Qmax, while the elastic pressure-vessel approximation lets pressure decay as volume falls."
  },
  {
    title: "Fluid resistance",
    body: "Darcy-Weisbach loss adds a length-to-diameter penalty, using a Reynolds-based friction factor to reduce velocity through the urethral conduit."
  },
  {
    title: "Radius sensitivity",
    body: "Area scales with diameter squared, and viscous resistance has even stronger diameter dependence, so small strictures can dramatically reduce flow."
  }
];

export function EducationPanel() {
  return (
    <section id="physics" className="rounded-lg border border-line bg-white p-5 shadow-panel">
      <div className="border-b border-line pb-4">
        <h2 className="text-xl font-semibold text-ink">Physics of Urination</h2>
        <p className="mt-2 max-w-3xl text-sm leading-6 text-muted">
          FlowState is a first-principles teaching model. It is useful for intuition, sensitivity analysis, and
          engineering discussion, but it is not calibrated for diagnosis or patient-specific prediction.
        </p>
      </div>
      <div className="mt-4 grid min-w-0 grid-cols-[minmax(0,1fr)] gap-3 md:grid-cols-5">
        {physicsNotes.map((note) => (
          <article key={note.title} className="rounded-md border border-line bg-lab p-3">
            <h3 className="text-sm font-semibold text-ink">{note.title}</h3>
            <p className="mt-2 text-sm leading-5 text-muted">{note.body}</p>
          </article>
        ))}
      </div>
    </section>
  );
}
