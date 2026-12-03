import Link from "next/link";
import { redirect } from "next/navigation";
import { session } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { FeatureCard } from "@/components/shared/FeatureCard";
import { SideCard, StatTile, StatusBadge, StepGuide } from "@/components/shared/PageLayout";

// FR-DASH-03: centralized overview with non-redundant KPI strip, 3-stage workflow
// cards with live status, recent workspace documents, and next-step guidance.
export default async function DashboardPage() {
  const state = await session();
  if (state.status === "anonymous") redirect("/login");
  if (state.status === "unreachable") return null;
  const user = state.user;

  const [analysis, analysisCount, roadmap, roadmapCount, latestCv, cvCount] = await Promise.all([
    prisma.careerAnalysis.findFirst({
      where: { userId: user.id },
      orderBy: { createdAt: "desc" },
      select: {
        id: true,
        status: true,
        createdAt: true,
        uploadedFile: { select: { originalFilename: true } },
        recommendations: {
          orderBy: { rank: "asc" },
          take: 1,
          select: { matchScore: true, jobPosition: { select: { title: true } } },
        },
      },
    }),
    prisma.careerAnalysis.count({ where: { userId: user.id } }),
    prisma.roadmap.findFirst({
      where: { userId: user.id },
      orderBy: { createdAt: "desc" },
      select: {
        id: true,
        status: true,
        durationMonths: true,
        weeklyStudyHours: true,
        targetJobPosition: { select: { title: true } },
        items: { select: { status: true } },
      },
    }),
    prisma.roadmap.count({ where: { userId: user.id } }),
    prisma.cvDocument.findFirst({
      where: { userId: user.id },
      orderBy: { updatedAt: "desc" },
      select: { id: true, title: true, status: true, updatedAt: true, generatedFileKey: true },
    }),
    prisma.cvDocument.count({ where: { userId: user.id } }),
  ]);

  const roadmapDone = roadmap ? roadmap.items.filter((item) => item.status === "completed").length : 0;
  const roadmapPct = roadmap && roadmap.items.length ? Math.round((roadmapDone / roadmap.items.length) * 100) : 0;
  const topRecommendation = analysis?.recommendations[0] ?? null;

  const journeySteps = [
    {
      title: "Analisis CV & Standar ATS",
      body: "Unggah CV dan periksa keterbacaan segmen serta kecocokan posisi junior.",
      done: analysis?.status === "completed",
    },
    {
      title: "Susun Career Roadmap",
      body: "Petakan skill gap terhadap posisi target dan jadwalkan belajar mingguan.",
      done: Boolean(roadmap),
    },
    {
      title: "Siapkan CV ATS Siap Kirim",
      body: "Susun CV satu kolom ramah ATS dan ekspor dokumen PDF privat.",
      done: Boolean(latestCv),
    },
  ];
  const journeyDone = journeySteps.filter((step) => step.done).length;
  const nextStepIndex = journeySteps.findIndex((step) => !step.done);

  const primaryAction =
    analysis?.status !== "completed"
      ? { href: "/dashboard/analysis", label: "Mulai Analisis CV", hint: "Langkah pertama: unggah CV PDF/DOCX kamu." }
      : !roadmap
        ? { href: "/dashboard/roadmap", label: "Susun Career Roadmap", hint: "Lanjutkan hasil analisismu ke jadwal belajar mingguan." }
        : !latestCv
          ? { href: "/dashboard/cv-builder", label: "Buat Dokumen CV ATS", hint: "Susun CV satu kolom ramah ATS dari profilmu." }
          : { href: `/dashboard/roadmap/${roadmap.id}`, label: "Lanjutkan Progres Belajar", hint: "Perbarui capaian mingguan dan dokumen CV kamu." };

  return (
    <section className="mx-auto max-w-6xl space-y-8 p-5 md:p-10">
      {/* 1. Welcome & Dynamic Next-Best-Action Banner */}
      <div className="rounded-2xl bg-primary p-6 text-white shadow-sm md:p-8">
        <div className="flex flex-col justify-between gap-6 lg:flex-row lg:items-center">
          <div className="max-w-2xl">
            <p className="text-xs font-bold text-white">Workspace Pengembangan Karier</p>
            <h1 className="mt-1.5 text-2xl font-extrabold tracking-tight sm:text-3xl">
              Selamat datang kembali, {user.name}
            </h1>
            <p className="mt-2 text-sm leading-6 text-white">
              {primaryAction.hint} Seluruh data analisis, roadmap mingguan, dan CV ATS kamu terhubung dalam satu ruang kerja.
            </p>
          </div>

          <div className="flex shrink-0 flex-wrap items-center gap-3">
            <Link
              href={primaryAction.href}
              className="inline-flex min-h-[44px] items-center justify-center rounded-xl bg-white px-5 py-3 text-sm font-bold text-deep shadow-sm transition-colors hover:bg-background"
            >
              {primaryAction.label}
            </Link>
            <Link
              href="/dashboard/cv-builder"
              className="inline-flex min-h-[44px] items-center justify-center rounded-xl border border-white/40 bg-deep px-5 py-3 text-sm font-semibold text-white transition-colors hover:bg-text"
            >
              CV Builder
            </Link>
          </div>
        </div>
      </div>

      {/* 2. Account KPI Overview Strip */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatTile
          label="Rekomendasi Utama"
          value={topRecommendation ? `${topRecommendation.matchScore}% · ${topRecommendation.jobPosition.title}` : "Belum dianalisis"}
          sub={analysis ? `Dari ${analysisCount} riwayat analisis` : "Unggah CV untuk melihat kecocokan"}
          highlight={Boolean(topRecommendation)}
        />
        <StatTile
          label="Progres Roadmap"
          value={roadmap ? `${roadmapPct}% Selesai` : "Belum disusun"}
          sub={roadmap ? `${roadmapDone}/${roadmap.items.length} minggu · ${roadmap.targetJobPosition.title}` : `${roadmapCount} roadmap tersimpan`}
        />
        <StatTile
          label="Dokumen CV ATS"
          value={`${cvCount} Dokumen`}
          sub={latestCv ? `Terakhir: ${latestCv.title}` : "Format 1 kolom standar ATS"}
        />
        <StatTile
          label="Kelengkapan Alur"
          value={`${journeyDone} dari 3 Tahap`}
          sub={nextStepIndex === -1 ? "Seluruh fitur utama aktif" : `Berikutnya: Tahap ${nextStepIndex + 1}`}
        />
      </div>

      {/* 3. Three Core Features Workflow */}
      <div>
        <div className="mb-4 flex flex-wrap items-baseline justify-between gap-2">
          <div>
            <h2 className="text-lg font-extrabold tracking-tight text-text">Alur Fitur Utama</h2>
            <p className="text-xs text-secondary">Pilih modul kerja sesuai kebutuhan persiapan kariermu saat ini.</p>
          </div>
        </div>
        <div className="grid gap-5 md:grid-cols-3">
          <FeatureCard
            title="AI Career Analysis"
            description="Ekstrak isi CV per segmen secara objektif, periksa skor struktur ATS, dan dapatkan kecocokan posisi junior."
            href="/dashboard/analysis"
            icon="analysis"
            step="Tahap 01"
            status={analysis?.status ?? "not_started"}
            ctaLabel={analysis ? "Analisis atau lihat riwayat" : "Unggah CV pertama"}
          />
          <FeatureCard
            title="AI Career Roadmap"
            description="Ukur skill gap terhadap posisi target katalog lalu jadwalkan rencana belajar mingguan sesuai kapasitas waktu."
            href="/dashboard/roadmap"
            icon="roadmap"
            step="Tahap 02"
            status={roadmap?.status ?? "not_started"}
            ctaLabel={roadmap ? "Kelola roadmap belajar" : "Susun rencana belajar"}
          />
          <FeatureCard
            title="AI CV Builder"
            description="Susun CV format satu kolom ramah ATS, rapikan kalimat berbasis fakta nyata dengan AI, dan ekspor PDF privat."
            href="/dashboard/cv-builder"
            icon="cv"
            step="Tahap 03"
            status={latestCv?.status ?? "not_started"}
            ctaLabel={latestCv ? "Kelola dokumen CV" : "Buat CV baru"}
          />
        </div>
      </div>

      {/* 4. Recent Workspace Items + Step Guide */}
      <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_320px]">
        <div className="rounded-2xl border border-border bg-white p-6 shadow-sm">
          <div className="flex items-center justify-between gap-3 border-b border-border pb-4">
            <div>
              <h2 className="text-lg font-extrabold tracking-tight text-text">Dokumen &amp; Aktivitas Terakhir</h2>
              <p className="text-xs text-secondary">Akses cepat ke hasil analisis, rencana belajar, dan draf CV terakhirmu.</p>
            </div>
          </div>

          <ul className="mt-2 divide-y divide-border text-sm">
            <li className="flex flex-wrap items-center justify-between gap-3 py-4">
              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="text-xs font-bold text-primary">Career Analysis</span>
                  {analysis && <StatusBadge status={analysis.status} />}
                </div>
                <p className="mt-1 truncate font-bold text-text">
                  {analysis ? (analysis.uploadedFile?.originalFilename ?? "Dokumen CV") : "Belum ada CV yang dianalisis"}
                </p>
                <p className="mt-0.5 text-xs text-secondary">
                  {analysis
                    ? `${new Date(analysis.createdAt).toLocaleDateString("id-ID")}${
                        topRecommendation ? ` · Rekomendasi: ${topRecommendation.jobPosition.title} (${topRecommendation.matchScore}%)` : ""
                      }`
                    : "Unggah PDF atau DOCX untuk melihat evaluasi segmen ATS."}
                </p>
              </div>
              <Link
                className="inline-flex min-h-[44px] shrink-0 items-center rounded-xl border border-border bg-background px-4 py-2 text-xs font-bold text-deep transition-colors hover:border-primary hover:bg-primary hover:text-white"
                href={analysis && analysis.status === "completed" ? `/dashboard/analysis/${analysis.id}` : "/dashboard/analysis"}
              >
                {analysis?.status === "completed" ? "Buka Laporan" : "Mulai Analisis"}
              </Link>
            </li>

            <li className="flex flex-wrap items-center justify-between gap-3 py-4">
              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="text-xs font-bold text-primary">Career Roadmap</span>
                  {roadmap && <StatusBadge status={roadmap.status} />}
                </div>
                <p className="mt-1 truncate font-bold text-text">
                  {roadmap ? roadmap.targetJobPosition.title : "Belum ada roadmap belajar"}
                </p>
                <p className="mt-0.5 text-xs text-secondary">
                  {roadmap
                    ? `${roadmap.durationMonths} bulan · ${roadmap.weeklyStudyHours} jam/minggu · ${roadmapDone}/${roadmap.items.length} minggu selesai`
                    : "Pilih posisi target untuk menyusun jadwal belajar per minggu."}
                </p>
              </div>
              <Link
                className="inline-flex min-h-[44px] shrink-0 items-center rounded-xl border border-border bg-background px-4 py-2 text-xs font-bold text-deep transition-colors hover:border-primary hover:bg-primary hover:text-white"
                href={roadmap ? `/dashboard/roadmap/${roadmap.id}` : "/dashboard/roadmap"}
              >
                {roadmap ? "Buka Roadmap" : "Susun Roadmap"}
              </Link>
            </li>

            <li className="flex flex-wrap items-center justify-between gap-3 pt-4">
              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="text-xs font-bold text-primary">CV Builder</span>
                  {latestCv && <StatusBadge status={latestCv.status} />}
                </div>
                <p className="mt-1 truncate font-bold text-text">
                  {latestCv ? latestCv.title : "Belum ada dokumen CV tersimpan"}
                </p>
                <p className="mt-0.5 text-xs text-secondary">
                  {latestCv
                    ? `Diperbarui ${new Date(latestCv.updatedAt).toLocaleDateString("id-ID")}`
                    : "Buat CV satu kolom dengan ukuran dan font standar ATS."}
                </p>
              </div>
              <div className="flex items-center gap-2">
                {latestCv?.generatedFileKey && (
                  <a
                    href={`/api/cv-documents/${latestCv.id}/download`}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex min-h-[44px] items-center rounded-xl border border-border bg-white px-3.5 py-2 text-xs font-semibold text-text transition-colors hover:border-primary hover:text-deep"
                  >
                    Unduh PDF
                  </a>
                )}
                <Link
                  className="inline-flex min-h-[44px] items-center rounded-xl border border-border bg-background px-4 py-2 text-xs font-bold text-deep transition-colors hover:border-primary hover:bg-primary hover:text-white"
                  href={latestCv ? `/dashboard/cv-builder/${latestCv.id}` : "/dashboard/cv-builder"}
                >
                  {latestCv ? "Buka Editor" : "Buat CV"}
                </Link>
              </div>
            </li>
          </ul>
        </div>

        <aside className="space-y-5">
          <SideCard title={`Panduan Alur (${journeyDone}/3 Selesai)`}>
            <div className="mb-4 h-2 w-full overflow-hidden rounded-full bg-border">
              <div
                className="h-full rounded-full bg-primary transition-all"
                style={{ width: `${Math.round((journeyDone / 3) * 100)}%` }}
              />
            </div>
            <StepGuide
              current={nextStepIndex === -1 ? 3 : nextStepIndex}
              steps={journeySteps.map(({ title, body }) => ({ title, body }))}
            />
          </SideCard>
        </aside>
      </div>
    </section>
  );
}
