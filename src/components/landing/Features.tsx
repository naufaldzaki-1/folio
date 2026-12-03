import Link from "next/link";

const cards = [
  {
    title: "Analisis Skor CV",
    body: "Evaluasi struktur segmen, kelengkapan informasi, dan keterbacaan parser ATS secara instan.",
    badge: "Skor ATS",
    icon: "target",
    offset: "lg:-translate-y-2",
  },
  {
    title: "Rekomendasi Pekerjaan",
    body: "Pencocokan skill CV terhadap katalog posisi junior lengkap dengan bukti pendukung.",
    badge: "Sesuai Skill",
    icon: "briefcase",
    offset: "lg:translate-y-4",
  },
  {
    title: "Optimasi Keyword",
    body: "Deteksi skill yang belum tertulis di CV agar relevan dengan kata kunci industri.",
    badge: "AI Keyword",
    icon: "bulb",
    offset: "lg:-translate-y-2",
  },
  {
    title: "Persiapan Wawancara",
    body: "Susun roadmap belajar mingguan & ringkasan profil diri untuk menghadapi rekruter.",
    badge: "Simulasi AI",
    icon: "chat",
    offset: "lg:translate-y-4",
  },
];

function CardIllustration({ icon }: { icon: string }) {
  const shared = {
    viewBox: "0 0 24 24",
    className: "h-7 w-7 text-white",
    fill: "none",
    stroke: "currentColor",
    strokeWidth: 1.9,
    strokeLinecap: "round" as const,
    strokeLinejoin: "round" as const,
    "aria-hidden": true,
  };

  if (icon === "target") {
    return (
      <svg {...shared}>
        <circle cx="11" cy="11" r="7" />
        <circle cx="11" cy="11" r="3" />
        <path d="M16.5 16.5L21 21" />
      </svg>
    );
  }
  if (icon === "briefcase") {
    return (
      <svg {...shared}>
        <rect x="3" y="7" width="18" height="13" rx="2.5" />
        <path d="M8 7V5a2 2 0 012-2h4a2 2 0 012 2v2" />
        <path d="M12 11v4M10 13h4" />
      </svg>
    );
  }
  if (icon === "bulb") {
    return (
      <svg {...shared}>
        <path d="M9 18h6M10 21h4" />
        <path d="M12 3a6 6 0 00-3.5 10.9c.6.5 1 1.2 1 2h5c0-.8.4-1.5 1-2A6 6 0 0012 3z" />
      </svg>
    );
  }
  return (
    <svg {...shared}>
      <path d="M21 15a2 2 0 01-2 2H7l-4 4V5a2 2 0 012-2h14a2 2 0 012 2z" />
      <path d="M8 9h8M8 13h5" />
    </svg>
  );
}

export function Features() {
  return (
    <section id="fitur" className="scroll-mt-24 bg-white py-10 sm:py-14">
      <div id="analisis-ai" className="mx-auto max-w-6xl scroll-mt-24 px-5 sm:px-6">
        <div className="rounded-[32px] bg-primary px-6 py-12 shadow-lg sm:px-10 sm:py-16 lg:px-14">
          <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
            <div>
              <p className="text-xs font-bold uppercase tracking-widest text-white">Fitur Unggulan</p>
              <h2 className="mt-2 text-3xl font-extrabold leading-tight tracking-tight text-white sm:text-4xl">
                Analisis &amp; Rekomendasi AI
              </h2>
            </div>
            <Link
              href="/dashboard/analysis"
              className="inline-flex min-h-[44px] items-center gap-1.5 self-start rounded-full bg-white px-5 py-2.5 text-xs font-bold text-deep transition-colors hover:bg-[#C4F042] hover:text-text sm:self-auto"
            >
              Coba Analisis CV <span aria-hidden="true">→</span>
            </Link>
          </div>

          <div className="mt-12 grid gap-5 pb-4 sm:grid-cols-2 lg:grid-cols-4">
            {cards.map((card) => (
              <article
                key={card.title}
                className={`relative flex flex-col rounded-2xl bg-white p-6 shadow-md transition-transform duration-200 hover:-translate-y-1 ${card.offset}`}
              >
                <span
                  aria-hidden="true"
                  className="absolute right-4 top-4 text-border"
                >
                  <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M21.44 11.05l-9.19 9.19a6 6 0 01-8.49-8.49l9.19-9.19a4 4 0 015.66 5.66l-9.2 9.19a2 2 0 01-2.83-2.83l8.49-8.48" />
                  </svg>
                </span>

                <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-primary shadow-sm">
                  <CardIllustration icon={card.icon} />
                </div>

                <h3 className="mt-5 text-lg font-extrabold tracking-tight text-text">
                  {card.title}
                </h3>
                <p className="mt-2 flex-1 text-sm leading-6 text-secondary">
                  {card.body}
                </p>

                <div className="mt-5 pt-2">
                  <span className="inline-flex rounded-full bg-text px-3.5 py-1 text-[11px] font-bold text-white">
                    {card.badge}
                  </span>
                </div>
              </article>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
