import Link from "next/link";

export function Hero() {
  return (
    <section className="relative overflow-hidden bg-white">
      <div className="mx-auto max-w-6xl px-5 pb-20 pt-14 sm:px-6 sm:pb-24 sm:pt-20">
        <div className="grid items-center gap-12 lg:grid-cols-[1.08fr_1fr] lg:gap-12">
          <div className="text-center lg:text-left">
            <h1 className="text-4xl font-extrabold leading-[1.1] tracking-tight text-text sm:text-5xl lg:text-[3.4rem]">
              Bangun CV Terbaikmu dengan AI &amp; Temukan{" "}
              <span className="text-primary">Karir Impian</span>
            </h1>

            <p className="mx-auto mt-5 max-w-xl text-base leading-8 text-secondary sm:text-lg lg:mx-0">
              Analisis CV instan dan rekomendasi pekerjaan yang sesuai dengan keahlianmu.
            </p>

            <div className="mt-8 flex flex-col items-center justify-center gap-3.5 sm:flex-row lg:justify-start">
              <Link
                href="/register"
                className="inline-flex min-h-[48px] w-full items-center justify-center gap-2 rounded-full bg-primary px-8 py-3.5 text-sm font-bold text-white shadow-lg shadow-primary/25 transition-all hover:-translate-y-0.5 hover:bg-deep sm:w-auto"
              >
                Buat CV Sekarang <span aria-hidden="true">→</span>
              </Link>
              <a
                href="#fitur"
                className="inline-flex min-h-[48px] w-full items-center justify-center rounded-full border border-border bg-white px-7 py-3.5 text-sm font-semibold text-text transition-colors hover:border-primary hover:text-deep sm:w-auto"
              >
                Pelajari Fitur
              </a>
            </div>
          </div>

          <div className="relative mx-auto w-full max-w-md lg:max-w-none">
            <svg
              viewBox="0 0 480 440"
              aria-hidden="true"
              className="pointer-events-none absolute -inset-4 h-[108%] w-[108%] text-[#C4F042]"
            >
              <path
                fill="currentColor"
                d="M94.5,58.6C151.4,19.4,234.8,8.5,305.4,37.8C376,67.1,433.8,136.6,445.7,213.7C457.6,290.8,423.6,375.5,358.9,410.5C294.2,445.5,198.8,430.8,125.6,390.6C52.4,350.4,1.4,284.7,9.7,214.2C18,143.7,37.6,97.8,94.5,58.6Z"
              />
            </svg>

            <div className="relative mx-auto rotate-1 rounded-3xl border border-border bg-white p-4 shadow-xl transition-transform duration-300 hover:rotate-0 sm:p-5">
              <div className="overflow-hidden rounded-2xl border border-border bg-background p-5 sm:p-6">
                <div className="flex items-center gap-3.5 rounded-2xl border border-border bg-white p-3.5 shadow-sm">
                  <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl border border-border bg-background p-1.5">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src="/logo/4.png?v=2"
                      alt="Ikon aplikasi FOLIO"
                      width={1029}
                      height={1029}
                      fetchPriority="high"
                      className="h-full w-full object-contain"
                    />
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-bold text-text">Nadia Putri — Kandidat</p>
                    <p className="truncate text-xs text-secondary">UI/UX Designer · Frontend Developer</p>
                  </div>
                  <span className="rounded-full bg-text px-2.5 py-1 text-[11px] font-bold text-white">
                    ATS 94%
                  </span>
                </div>

                <div className="mt-4 rounded-2xl border border-border bg-white p-4">
                  <div className="flex items-center justify-between text-xs font-bold text-text">
                    <span>Ringkasan &amp; Pengalaman</span>
                    <span className="rounded-md bg-background px-2 py-0.5 text-[10px] font-semibold text-deep">
                      Format ATS
                    </span>
                  </div>
                  <ul className="mt-3 space-y-1.5 text-xs leading-5 text-secondary">
                    <li>• Merancang antarmuka web responsif dan sistem komponen.</li>
                    <li>• Mengelola kueri SQL untuk laporan analitik mingguan.</li>
                  </ul>
                  <div className="mt-4 flex flex-wrap gap-1.5">
                    {["Figma", "React", "TypeScript", "SQL", "User Research"].map((skill) => (
                      <span
                        key={skill}
                        className="rounded-full border border-border bg-background px-2.5 py-1 text-[11px] font-semibold text-text"
                      >
                        {skill}
                      </span>
                    ))}
                  </div>
                </div>
              </div>
            </div>

            <div className="relative z-10 -mt-5 ml-1 inline-flex items-center gap-3 rounded-2xl border border-border bg-white px-4 py-3 shadow-lg sm:absolute sm:-bottom-5 sm:-left-6 sm:mt-0">
              <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-primary text-white">
                <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                  <path d="M22 11.08V12a10 10 0 11-5.93-9.14" />
                  <polyline points="22 4 12 14.01 9 11.01" />
                </svg>
              </span>
              <div>
                <p className="text-xs font-extrabold text-text">Analisis AI &amp; Skor Akurat</p>
                <p className="text-[11px] text-secondary">Terukur dari isi CV &amp; katalog</p>
              </div>
            </div>

            <div
              aria-hidden="true"
              className="absolute -bottom-4 right-2 z-10 hidden h-16 w-16 items-center justify-center rounded-2xl border-2 border-white bg-primary text-white shadow-xl sm:flex"
            >
              <svg viewBox="0 0 24 24" className="h-8 w-8" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round">
                <rect x="4" y="7" width="16" height="12" rx="4" />
                <path d="M12 3v4M9 12h.01M15 12h.01M9.5 16h5" />
              </svg>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
