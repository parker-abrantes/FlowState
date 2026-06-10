import type { LucideIcon } from "lucide-react";

type MetricCardProps = {
  label: string;
  value: string;
  unit: string;
  detail: string;
  icon: LucideIcon;
  accent?: "teal" | "cyan" | "amber" | "danger";
};

const accentMap = {
  teal: "text-teal bg-teal/10",
  cyan: "text-cyan bg-cyan/10",
  amber: "text-amber bg-amber/10",
  danger: "text-danger bg-danger/10"
};

export function MetricCard({ label, value, unit, detail, icon: Icon, accent = "teal" }: MetricCardProps) {
  return (
    <article className="rounded-lg border border-line bg-white p-4 shadow-panel">
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.08em] text-muted">{label}</p>
          <div className="mt-2 flex items-baseline gap-2">
            <span className="text-3xl font-semibold text-ink">{value}</span>
            <span className="text-sm font-medium text-muted">{unit}</span>
          </div>
        </div>
        <div className={`grid size-9 place-items-center rounded-md ${accentMap[accent]}`}>
          <Icon size={18} strokeWidth={2} />
        </div>
      </div>
      <p className="mt-3 text-sm leading-5 text-muted">{detail}</p>
    </article>
  );
}
