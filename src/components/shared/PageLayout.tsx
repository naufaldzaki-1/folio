import Link from "next/link";

export function PageHeader({
  tag,
  title,
  description,
  actions,
}: {
  tag: string;
  title: string;
  description: string;
  actions?: React.ReactNode;
}) {
  return (
    <div className="flex flex-col gap-4 border-b border-border pb-6 md:flex-row md:items-end md:justify-between">
      <div className="max-w-2xl">
        <p className="text-xs font-bold text-primary">{tag}</p>
        <h1 className="mt-1.5 text-3xl font-extrabold tracking-tight text-text">{title}</h1>
        <p className="mt-2 text-sm leading-6 text-secondary">{description}</p>
      </div>
      {actions && <div className="flex shrink-0 flex-wrap items-center gap-2.5">{actions}</div>}
    </div>
  );
}

export function BackLink({ href, label }: { href: string; label: string }) {
  return (
    <Link
      href={href}
      className="inline-flex min-h-[44px] items-center gap-1.5 text-xs font-bold text-deep transition-colors hover:text-primary"
    >
      <svg viewBox="0 0 20 20" className="h-4 w-4 shrink-0" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
        <path d="M12.5 4.5L7 10l5.5 5.5" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
      <span>{label}</span>
    </Link>
  );
}

const statusMap: Record<string, { label: string; cls: string }> = {
  completed: { label: "Selesai", cls: "border-emerald-300 bg-white text-emerald-800" },
  exported: { label: "PDF Siap", cls: "border-emerald-300 bg-white text-emerald-800" },
  active: { label: "Aktif", cls: "border-primary/35 bg-white text-deep" },
  in_progress: { label: "Berlangsung", cls: "border-primary/35 bg-white text-deep" },
  draft: { label: "Draf", cls: "border-border bg-background text-text" },
  pending: { label: "Menunggu", cls: "border-amber-300 bg-white text-amber-900" },
  not_started: { label: "Belum dimulai", cls: "border-border bg-white text-secondary" },
  failed: { label: "Gagal", cls: "border-red-300 bg-white text-red-700" },
};

export function StatusBadge({ status, label }: { status: string; label?: string }) {
  const entry = statusMap[status] ?? { label: status, cls: "border-border bg-white text-secondary" };
  return (
    <span className={`inline-flex items-center rounded-lg border px-2.5 py-0.5 text-[11px] font-semibold ${entry.cls}`}>
      {label ?? entry.label}
    </span>
  );
}

export function StatTile({
  label,
  value,
  sub,
  highlight,
}: {
  label: string;
  value: React.ReactNode;
  sub?: React.ReactNode;
  highlight?: boolean;
}) {
  return (
    <div
      className={`rounded-2xl border p-4 shadow-sm ${
        highlight ? "border-primary/35 bg-white" : "border-border bg-white"
      }`}
    >
      <p className="text-xs font-semibold text-secondary">{label}</p>
      <p className={`mt-1.5 truncate text-lg font-extrabold tracking-tight ${highlight ? "text-deep" : "text-text"}`}>
        {value}
      </p>
      {sub && <p className="mt-1 truncate text-xs text-secondary">{sub}</p>}
    </div>
  );
}

export function SideCard({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div className="rounded-2xl border border-border bg-white p-5 shadow-sm">
      <p className="text-sm font-bold text-text">{title}</p>
      <div className="mt-3">{children}</div>
    </div>
  );
}

export function StepGuide({
  steps,
  current,
}: {
  steps: { title: string; body: string }[];
  current: number;
}) {
  return (
    <ol className="relative space-y-4">
      {steps.map((step, index) => {
        const done = index < current;
        const active = index === current;
        return (
          <li key={step.title} className="relative flex gap-3">
            {index < steps.length - 1 && (
              <span
                aria-hidden="true"
                className={`absolute left-[13px] top-7 h-[calc(100%-4px)] w-0.5 ${done ? "bg-primary" : "bg-border"}`}
              />
            )}
            <span
              className={`relative z-10 flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-xs font-bold ${
                done
                  ? "bg-primary text-white"
                  : active
                    ? "border-2 border-primary bg-white text-deep"
                    : "border border-border bg-white text-secondary"
              }`}
            >
              {done ? "✓" : index + 1}
            </span>
            <div className="pb-1">
              <p className={`text-sm font-semibold ${active || done ? "text-text" : "text-secondary"}`}>{step.title}</p>
              <p className="mt-0.5 text-xs leading-5 text-secondary">{step.body}</p>
            </div>
          </li>
        );
      })}
    </ol>
  );
}

export function SummaryRow({ label, value }: { label: string; value: React.ReactNode }) {
  return (
    <div className="flex items-start justify-between gap-3 py-2 text-sm">
      <dt className="text-secondary">{label}</dt>
      <dd className="text-right font-semibold text-text">{value}</dd>
    </div>
  );
}

export function CheckItem({ done, label }: { done: boolean; label: string }) {
  return (
    <li className="flex items-center gap-2.5 text-sm">
      <span
        className={`flex h-5 w-5 shrink-0 items-center justify-center rounded-full text-[10px] font-bold ${
          done ? "bg-primary text-white" : "border border-border bg-white text-transparent"
        }`}
        aria-hidden="true"
      >
        ✓
      </span>
      <span className={done ? "font-medium text-text" : "text-secondary"}>{label}</span>
    </li>
  );
}
