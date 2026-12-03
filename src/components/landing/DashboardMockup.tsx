// The product mockup. Built from divs + SVG only: no screenshots, no external
// images. Everything is labelled "Contoh tampilan" so nobody mistakes the sample
// numbers for a real analysis result.

// Fixed sample data — not computed, not from AI.
const sampleScores = [
  { title: "Frontend Developer", score: 82, tone: "bg-primary" },
  { title: "Data Analyst", score: 64, tone: "bg-deep" },
];
const sampleSteps = [
  { label: "Dasar JavaScript", done: true },
  { label: "React & komponen", done: true },
  { label: "Pengujian frontend", done: false },
];

export function DashboardMockup() {
  return (
    <section id="template" className="scroll-mt-24 bg-white py-16 sm:py-20">
      <div className="mx-auto max-w-5xl px-5 sm:px-6">
        <div className="text-center">
          <p className="text-xs font-bold uppercase tracking-widest text-primary">Template &amp; Contoh Hasil</p>
          <h2 className="mt-2 text-3xl font-extrabold tracking-tight text-text sm:text-4xl">
            Pratinjau Analisis, Roadmap &amp; CV ATS
          </h2>
          <p className="mx-auto mt-3 max-w-xl text-sm leading-6 text-secondary">
            Contoh tampilan di dalam dashboard FOLIO setelah kamu mengunggah CV atau menyusun CV ATS satu kolom.
          </p>
        </div>

        <div className="mt-10 rounded-3xl border border-border bg-white p-3 shadow-xl shadow-text/5 sm:p-4">
        {/* Fake window chrome so it reads as a product shot. */}
        <div className="mb-3 flex items-center gap-1.5 px-1" aria-hidden="true">
          <span className="h-2.5 w-2.5 rounded-full bg-border" />
          <span className="h-2.5 w-2.5 rounded-full bg-border" />
          <span className="h-2.5 w-2.5 rounded-full bg-border" />
          <span className="ml-3 h-4 flex-1 rounded-md bg-background" />
        </div>

        <div className="grid gap-3 rounded-2xl bg-background p-3 sm:grid-cols-3 sm:p-4">
          <RecommendationCard />
          <RoadmapCard />
          <CvPreviewCard />
        </div>
      </div>
      </div>
    </section>
  );
}

function RecommendationCard() {
  return (
    <div className="rounded-2xl border border-border bg-white p-4 sm:col-span-2">
      <div className="flex items-center justify-between gap-2">
        <p className="text-[11px] font-bold uppercase tracking-wider text-secondary">Rekomendasi posisi</p>
        <span className="rounded-full border border-border bg-background px-2.5 py-0.5 text-[10px] font-semibold text-text">Contoh</span>
      </div>

      <div className="mt-3 space-y-3">
        {sampleScores.map((row, index) => (
          <div key={row.title}>
            <div className="flex items-baseline justify-between gap-3">
              <p className="text-sm font-medium">{row.title}</p>
              <p className="text-sm font-semibold text-deep">{row.score}%</p>
            </div>
            <div className="mt-1.5 h-1.5 w-full overflow-hidden rounded-full bg-border/60">
              <div
                className={`folio-fill h-full rounded-full ${row.tone}`}
                style={{ width: `${row.score}%`, "--folio-delay": `${index * 160}ms` } as React.CSSProperties}
              />
            </div>
          </div>
        ))}
      </div>

      <p className="mt-4 border-t border-border pt-3 text-[11px] leading-5 text-secondary">
        Angka contoh. Skor sebenarnya dihitung dari kecocokan skill CV dengan katalog posisi.
      </p>
    </div>
  );
}

function RoadmapCard() {
  return (
    <div className="rounded-2xl border border-border bg-white p-4">
      <p className="text-[11px] font-bold uppercase tracking-wider text-secondary">Roadmap</p>
      <p className="mt-2 text-sm font-semibold">Frontend Developer</p>
      <p className="text-[11px] text-secondary">3 bulan · 10 jam/minggu</p>

      <ul className="mt-3 space-y-2">
        {sampleSteps.map(step => (
          <li key={step.label} className="flex items-start gap-2 text-[11px] leading-5">
            <span
              aria-hidden="true"
              className={`mt-0.5 flex h-4 w-4 shrink-0 items-center justify-center rounded-full ${step.done ? "bg-primary text-white" : "border border-border bg-white text-transparent"}`}
            >
              <svg viewBox="0 0 20 20" className="h-2.5 w-2.5" fill="none" stroke="currentColor" strokeWidth="3">
                <path d="M4 10.5l4 4 8-8" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
            </span>
            <span className={step.done ? "text-secondary line-through" : "text-text"}>{step.label}</span>
          </li>
        ))}
      </ul>

      <div className="mt-4 h-1.5 w-full overflow-hidden rounded-full bg-border/60">
        <div className="folio-fill h-full w-2/3 rounded-full bg-primary" style={{ "--folio-delay": "220ms" } as React.CSSProperties} />
      </div>
    </div>
  );
}

function CvPreviewCard() {
  return (
    <div className="rounded-2xl border border-border bg-white p-4 sm:col-span-3">
      <div className="flex items-center justify-between">
        <p className="text-[11px] font-bold uppercase tracking-wider text-secondary">CV ATS · contoh</p>
        <span className="rounded-md border border-border px-2 py-0.5 text-[11px] text-secondary">PDF</span>
      </div>

      <div className="mt-3 grid gap-3 sm:grid-cols-[1.4fr_1fr]">
        {/* Real sample CV page snippet */}
        <div className="rounded-xl border border-border bg-white p-3.5 text-left">
          <p className="text-xs font-bold uppercase tracking-wide text-text">NADIA PUTRI</p>
          <p className="mt-0.5 text-[11px] text-secondary">0812-0000-0000 | nadia@email.com | Jakarta</p>
          <p className="mt-2.5 text-[11px] leading-4 text-text">
            Lulusan Informatika dengan pengalaman proyek web dan pengolahan data SQL.
          </p>
          <p className="mt-3 border-b border-text pb-0.5 text-[11px] font-bold text-text">Pendidikan</p>
          <p className="mt-1 text-[11px] font-semibold text-text">Universitas Contoh - Jakarta (2022 - 2026)</p>
        </div>

        <div className="flex flex-col justify-between gap-2">
          <div className="rounded-lg border border-border bg-background px-3 py-2 text-[11px] font-medium leading-5 text-text">Template ATS, satu kolom</div>
          <div className="rounded-lg border border-border bg-background px-3 py-2 text-[11px] font-medium leading-5 text-text">Font dan margin sesuai ketentuan</div>
          <div className="rounded-lg border border-border bg-background px-3 py-2 text-[11px] font-medium leading-5 text-text">Tersimpan privat</div>
        </div>
      </div>
    </div>
  );
}
