import Link from "next/link";

const roles = [
  {
    title: "UI/UX Designer - Tech Startup",
    rating: "4.9",
    tags: ["Full Time", "Remote", "Gaji Kompetitif"],
    visual: "ux",
  },
  {
    title: "Data Analyst - FinTech",
    rating: null,
    tags: ["Full Time", "Jakarta", "AI Matched"],
    visual: "data",
  },
  {
    title: "Full Stack Developer - AI Solutions",
    rating: null,
    tags: ["Remote", "Kontrak", "Sesuai Profil"],
    visual: "dev",
  },
];

function RoleHeaderVisual({ kind }: { kind: string }) {
  if (kind === "ux") {
    return (
      <div className="relative flex h-44 items-center justify-center overflow-hidden border-b border-border bg-background px-6">
        <svg viewBox="0 0 180 110" className="relative h-24 w-auto" fill="none" aria-hidden="true">
          <rect x="20" y="18" width="140" height="74" rx="12" fill="white" stroke="#18181B" strokeWidth="2" />
          <rect x="34" y="32" width="48" height="32" rx="8" fill="#8B5CF6" />
          <circle cx="58" cy="48" r="8" fill="white" />
          <rect x="92" y="34" width="54" height="8" rx="4" fill="#18181B" />
          <rect x="92" y="48" width="40" height="8" rx="4" fill="#E4E4E7" />
        </svg>
      </div>
    );
  }
  if (kind === "data") {
    return (
      <div className="relative flex h-44 items-center justify-center overflow-hidden border-b border-border bg-text px-6">
        <svg viewBox="0 0 240 120" aria-hidden="true" className="absolute inset-0 h-full w-full">
          <path d="M-10,90 Q60,20 130,75 T250,40" stroke="#C4F042" strokeWidth="8" fill="none" strokeLinecap="round" />
        </svg>
        <div className="relative flex items-center gap-3 rounded-2xl border border-border bg-white px-4 py-3 shadow-md">
          <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-primary text-white">
            <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true">
              <path d="M4 19h16M7 15v-4M12 15V7M17 15v-6" />
            </svg>
          </span>
          <div>
            <p className="text-xs font-extrabold text-text">AI Career Match</p>
            <p className="text-xs font-bold text-deep">SQL · Python · Tableau</p>
          </div>
        </div>
      </div>
    );
  }
  return (
    <div className="relative flex h-44 items-center justify-center overflow-hidden border-b border-border bg-primary px-6">
      <div className="relative flex items-center gap-3">
        <div className="flex h-14 w-14 items-center justify-center rounded-2xl border border-white/40 bg-deep text-white shadow-md">
          <svg viewBox="0 0 24 24" className="h-7 w-7" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
            <polyline points="16 18 22 12 16 6" />
            <polyline points="8 6 2 12 8 18" />
          </svg>
        </div>
        <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-white text-deep shadow-md">
          <svg viewBox="0 0 24 24" className="h-7 w-7" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
            <path d="M12 2l2.4 7.4h7.6l-6.2 4.5 2.4 7.4L12 16.8l-6.2 4.5 2.4-7.4L2 9.4h7.6z" />
          </svg>
        </div>
      </div>
    </div>
  );
}

export function Recommendations() {
  return (
    <section id="rekomendasi" className="scroll-mt-24 bg-background py-16 sm:py-20">
      <div className="mx-auto max-w-6xl px-5 sm:px-6">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div>
            <p className="text-xs font-bold uppercase tracking-widest text-primary">
              Rekomendasi Lowongan &amp; Template CV
            </p>
            <h2 className="mt-2 text-3xl font-extrabold leading-tight tracking-tight text-text sm:text-4xl">
              Rekomendasi Pekerjaan Terpopuler
            </h2>
          </div>
          <Link
            href="/dashboard/analysis"
            className="inline-flex min-h-[44px] items-center gap-1.5 text-sm font-bold text-deep transition-colors hover:text-primary"
          >
            Lihat Semua <span aria-hidden="true">→</span>
          </Link>
        </div>

        <div className="mt-10 grid gap-6 md:grid-cols-3">
          {roles.map((role) => (
            <article
              key={role.title}
              className="flex h-full flex-col overflow-hidden rounded-2xl border border-border bg-white shadow-sm transition-all duration-200 hover:-translate-y-1 hover:border-primary hover:shadow-md"
            >
              <RoleHeaderVisual kind={role.visual} />

              <div className="flex flex-1 flex-col p-6">
                <div className="flex items-start justify-between gap-2">
                  <h3 className="text-lg font-extrabold leading-snug tracking-tight text-text">
                    {role.title}
                  </h3>
                  {role.rating && (
                    <span className="shrink-0 rounded-full border border-border bg-background px-2.5 py-0.5 text-xs font-bold text-text">
                      ★ {role.rating}
                    </span>
                  )}
                </div>

                <div className="mt-4 flex flex-wrap gap-2">
                  {role.tags.map((tag) => (
                    <span
                      key={tag}
                      className="rounded-full border border-border bg-background px-3 py-1 text-xs font-semibold text-secondary"
                    >
                      {tag}
                    </span>
                  ))}
                </div>

                <div className="mt-6 flex items-center justify-end border-t border-border pt-4">
                  <Link
                    href="/register"
                    className="inline-flex min-h-[44px] items-center rounded-full bg-primary px-5 py-2 text-xs font-bold text-white shadow-sm transition-colors hover:bg-deep"
                  >
                    Lamar / Detail
                  </Link>
                </div>
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
