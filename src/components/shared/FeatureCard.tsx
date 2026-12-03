import Link from "next/link";
import { StatusBadge } from "@/components/shared/PageLayout";

type Props = {
  title: string;
  description: string;
  href: string;
  icon: "analysis" | "roadmap" | "cv";
  step: string;
  status?: string;
  statusLabel?: string;
  ctaLabel?: string;
};

function CardIcon({ icon }: { icon: Props["icon"] }) {
  const shared = {
    viewBox: "0 0 24 24",
    className: "h-5 w-5 text-white",
    fill: "none",
    stroke: "currentColor",
    strokeWidth: 1.9,
    strokeLinecap: "round" as const,
    strokeLinejoin: "round" as const,
    "aria-hidden": true,
  };

  if (icon === "analysis") {
    return (
      <svg {...shared}>
        <circle cx="11" cy="11" r="6.5" />
        <path d="M16 16l4.5 4.5" />
        <path d="M11 8v6M8 11h6" />
      </svg>
    );
  }
  if (icon === "roadmap") {
    return (
      <svg {...shared}>
        <circle cx="6" cy="18" r="2.5" />
        <circle cx="18" cy="6" r="2.5" />
        <path d="M8.5 18H13a3 3 0 003-3V8.5" />
      </svg>
    );
  }
  return (
    <svg {...shared}>
      <path d="M7 3h7l5 5v13H7a2 2 0 01-2-2V5a2 2 0 012-2z" />
      <path d="M14 3v5h5" />
      <path d="M9 13h6M9 17h4" />
    </svg>
  );
}

export function FeatureCard({ title, description, href, icon, step, status, statusLabel, ctaLabel = "Buka fitur" }: Props) {
  return (
    <Link
      href={href}
      className="group flex h-full flex-col rounded-2xl border border-border bg-white p-6 shadow-sm transition-colors hover:border-primary"
    >
      <div className="mb-4 flex items-center justify-between gap-3">
        <div className="flex items-center gap-2.5">
          <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-primary transition-colors group-hover:bg-deep">
            <CardIcon icon={icon} />
          </div>
          <span className="text-xs font-bold text-secondary">{step}</span>
        </div>
        {status && <StatusBadge status={status} label={statusLabel} />}
      </div>

      <h3 className="text-lg font-extrabold tracking-tight text-text">{title}</h3>
      <p className="mt-1.5 flex-1 text-sm leading-6 text-secondary">{description}</p>

      <div className="mt-5 flex items-center justify-between border-t border-border pt-3.5 text-xs font-bold text-deep transition-colors group-hover:text-primary">
        <span>{ctaLabel}</span>
        <svg viewBox="0 0 20 20" className="h-4 w-4 transition-transform group-hover:translate-x-0.5" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
          <path d="M7.5 4.5L13 10l-5.5 5.5" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      </div>
    </Link>
  );
}
