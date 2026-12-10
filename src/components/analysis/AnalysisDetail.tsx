"use client";
import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { AtsCvInsightCard, CvSegmentsReadOnly } from "@/components/analysis/CvAtsSegments";
import { DashboardLoadingSkeleton } from "@/components/shared/DashboardLoadingSkeleton";
import { BackLink, SideCard, StatTile, StatusBadge } from "@/components/shared/PageLayout";
import { evaluateCvAts } from "@/lib/career/ats";
import { normalizeProfile } from "@/lib/career/profile";
import type { Profile } from "@/lib/career/schema";
import { requestJson } from "@/lib/client-fetch";

type Explanation = {
  matchedSkills: { name: string; weight: number }[];
  notFoundInCv: { name: string; weight: number }[];
  evidence: { value: string; evidence: string }[];
  limitations: string[];
};
type Analysis = {
  status: string;
  uploadedFile?: { originalFilename: string } | null;
  careerProfile?: { extractedProfileJson?: Profile } | null;
  sourceProfiles?: { extractedProfileJson?: Profile }[];
  recommendations: {
    id: string;
    matchScore: number;
    rank: number;
    jobPosition: { title: string };
    explanationJson: Explanation;
  }[];
  insights: {
    profileSummary: string;
    strengthsJson: string[];
    improvementAreasJson: string[];
    careerPotentialJson: string[];
    cvEvaluationJson: string[];
  }[];
};

function toSafeProfile(raw: unknown): Profile | null {
  if (!raw || typeof raw !== "object") return null;
  const candidate = raw as Partial<Profile>;
  if (
    !Array.isArray(candidate.education) ||
    !Array.isArray(candidate.experience) ||
    !Array.isArray(candidate.projects) ||
    !Array.isArray(candidate.skills) ||
    !Array.isArray(candidate.certifications)
  ) {
    return null;
  }
  return normalizeProfile(candidate as Profile);
}

export function AnalysisDetail({ id }: { id: string }) {
  const [item, setItem] = useState<Analysis | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    requestJson<{ analysis: Analysis }>(`/api/career-analysis/${encodeURIComponent(id)}`)
      .then((value) => setItem(value.analysis))
      .catch((e) => setError(e instanceof Error ? e.message : "Analisis tidak dapat dimuat."))
      .finally(() => setLoading(false));
  }, [id]);

  const extractedProfile = useMemo(
    () =>
      toSafeProfile(
        item?.careerProfile?.extractedProfileJson ?? item?.sourceProfiles?.[0]?.extractedProfileJson,
      ),
    [item],
  );

  if (loading) return <DashboardLoadingSkeleton />;
  if (error) return <p role="alert" className="mx-auto max-w-6xl p-6 text-sm text-red-700 md:p-10">{error}</p>;
  if (!item) return <p className="mx-auto max-w-6xl p-6 text-sm text-secondary md:p-10">Analisis tidak ditemukan.</p>;

  const insight = item.insights[0];
  const topRec = item.recommendations[0];
  const atsSummary = extractedProfile ? evaluateCvAts(extractedProfile) : null;

  return (
    <section className="mx-auto max-w-6xl space-y-6 p-5 md:p-10">
      {/* 1. Report Header */}
      <div className="rounded-2xl border border-border bg-white p-6 shadow-sm">
        <BackLink href="/dashboard/analysis" label="Kembali ke Career Analysis" />
        <div className="mt-1 flex flex-wrap items-center justify-between gap-4">
          <div>
            <div className="flex flex-wrap items-center gap-2.5">
              <h1 className="text-2xl font-extrabold tracking-tight text-text sm:text-3xl">Laporan Career Analysis</h1>
              <StatusBadge status={item.status} />
            </div>
            <p className="mt-1 text-sm text-secondary">
              Dokumen sumber: <span className="font-semibold text-text">{item.uploadedFile?.originalFilename ?? "CV"}</span>
            </p>
          </div>
          <div className="flex flex-wrap gap-2.5">
            {(!atsSummary || atsSummary.score < 90) && (
              <Link
                href={`/dashboard/cv-builder?fromAnalysis=${encodeURIComponent(id)}#buat-cv-baru`}
                className="inline-flex min-h-[44px] items-center rounded-xl border border-border bg-background px-4 py-2.5 text-sm font-semibold text-deep transition-colors hover:border-primary hover:bg-white"
              >
                Impor ke CV Builder
              </Link>
            )}
            <Link
              href="/dashboard/roadmap"
              className="inline-flex min-h-[44px] items-center rounded-xl bg-primary px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition-colors hover:bg-deep"
            >
              Susun Career Roadmap
            </Link>
          </div>
        </div>
      </div>

      {/* 2. Key Metrics Strip */}
      <div className="grid gap-4 sm:grid-cols-3">
        <StatTile
          label="Rekomendasi Posisi Utama"
          value={topRec ? `${topRec.matchScore}% · ${topRec.jobPosition.title}` : "Belum tersedia"}
          sub={`${item.recommendations.length} posisi katalog dievaluasi`}
          highlight={Boolean(topRec)}
        />
        <StatTile
          label="Skor Struktur ATS"
          value={atsSummary ? `${atsSummary.score}/100` : "-"}
          sub={atsSummary ? atsSummary.level : "Menunggu ekstraksi segmen"}
        />
        <StatTile
          label="Fakta CV Terdeteksi"
          value={extractedProfile ? `${extractedProfile.skills.length} Keterampilan` : "-"}
          sub={
            extractedProfile
              ? `${extractedProfile.experience.length} pengalaman · ${extractedProfile.projects.length} proyek`
              : "Data profil belum dimuat"
          }
        />
      </div>

      {/* 3. Two-Column Report Content + Sticky Navigation */}
      <div className="grid gap-8 lg:grid-cols-[minmax(0,1fr)_280px]">
        <div className="min-w-0 space-y-6">
          <div className="rounded-2xl border border-amber-300 bg-white p-4 text-sm leading-6 text-amber-950">
            Skor kecocokan dihitung dari bobot kompetensi katalog terhadap teks CV, <strong>bukan</strong> probabilitas diterima kerja. Kompetensi berlabel &quot;Belum ditemukan dalam CV&quot; berarti belum tertulis di dokumen ini, bukan berarti kamu tidak menguasainya.
          </div>

          {item.status !== "completed" && (
            <div className="rounded-2xl border border-border bg-white p-5 text-sm text-secondary">
              {item.status === "pending"
                ? "Analisis belum dijalankan. Kembali ke halaman utama Career Analysis untuk melanjutkan."
                : item.status === "failed"
                  ? "Analisis gagal diproses. Kembali ke halaman Career Analysis untuk mencoba kembali."
                  : "Analisis sedang berjalan; muat ulang halaman beberapa saat lagi."}
            </div>
          )}

          {/* Section A: Recommendations */}
          <div id="rekomendasi" className="scroll-mt-24 space-y-5">
            <div className="flex items-baseline justify-between">
              <h2 className="text-lg font-extrabold tracking-tight text-text">Rekomendasi Posisi Katalog</h2>
              <span className="text-xs font-medium text-secondary">{item.recommendations.length} posisi cocok</span>
            </div>

            {item.recommendations.map((r) => (
              <article key={r.id} className="rounded-2xl border border-border bg-white p-6 shadow-sm">
                <div className="flex flex-wrap items-center justify-between gap-4">
                  <div className="flex items-center gap-3">
                    <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-primary text-sm font-extrabold text-white">
                      #{r.rank}
                    </span>
                    <h3 className="text-xl font-bold tracking-tight text-text">{r.jobPosition.title}</h3>
                  </div>
                  <div className="text-right">
                    <strong className="text-2xl font-extrabold text-deep">{r.matchScore}%</strong>
                    <p className="text-[11px] font-medium text-secondary">Kecocokan katalog</p>
                  </div>
                </div>

                <div className="mt-4 h-2 w-full overflow-hidden rounded-full bg-border">
                  <div className="h-full rounded-full bg-primary transition-all" style={{ width: `${Math.min(100, r.matchScore)}%` }} />
                </div>

                <div className="mt-6 grid gap-5 md:grid-cols-2">
                  <div className="rounded-xl border border-border bg-background p-4">
                    <h4 className="text-xs font-bold text-deep">Kompetensi Cocok ({r.explanationJson.matchedSkills.length})</h4>
                    <div className="mt-2.5 flex flex-wrap gap-1.5">
                      {r.explanationJson.matchedSkills.length ? (
                        r.explanationJson.matchedSkills.map((x) => (
                          <span
                            key={x.name}
                            className="rounded-lg border border-primary/25 bg-white px-2.5 py-1 text-xs font-semibold text-deep"
                          >
                            {x.name} <span className="text-secondary">· bobot {x.weight}</span>
                          </span>
                        ))
                      ) : (
                        <span className="text-xs text-secondary">Belum ditemukan dalam CV</span>
                      )}
                    </div>
                  </div>

                  <div className="rounded-xl border border-border bg-background p-4">
                    <h4 className="text-xs font-bold text-secondary">Belum Tertulis di CV ({r.explanationJson.notFoundInCv.length})</h4>
                    <div className="mt-2.5 flex flex-wrap gap-1.5">
                      {r.explanationJson.notFoundInCv.length ? (
                        r.explanationJson.notFoundInCv.map((x) => (
                          <span
                            key={x.name}
                            className="rounded-lg border border-border bg-white px-2.5 py-1 text-xs font-medium text-secondary"
                          >
                            {x.name} <span className="opacity-75">· bobot {x.weight}</span>
                          </span>
                        ))
                      ) : (
                        <span className="text-xs text-secondary">Seluruh kompetensi katalog terpenuhi</span>
                      )}
                    </div>
                  </div>
                </div>

                {r.explanationJson.evidence.length > 0 && (
                  <div className="mt-5">
                    <h4 className="text-xs font-bold text-secondary">Kutipan Bukti dari CV</h4>
                    <ul className="mt-2.5 space-y-2">
                      {r.explanationJson.evidence.map((x, i) => (
                        <li
                          key={i}
                          className="rounded-xl border-l-4 border-primary bg-background px-4 py-2.5 text-xs leading-5 text-text"
                        >
                          <span className="font-semibold">{x.value}:</span>{" "}
                          <span className="text-secondary">“{x.evidence}”</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                )}

                {r.explanationJson.limitations.length > 0 && (
                  <p className="mt-5 border-t border-border pt-3.5 text-xs leading-5 text-secondary">
                    {r.explanationJson.limitations.join(" ")}
                  </p>
                )}
              </article>
            ))}
          </div>

          {/* Section B: Career Insight */}
          {insight && (
            <article id="career-insight" className="scroll-mt-24 rounded-2xl border border-border bg-white p-6 shadow-sm">
              <h2 className="text-xl font-bold tracking-tight text-text">Career Insight AI</h2>
              <p className="mt-3 text-sm leading-7 text-text">{insight.profileSummary}</p>

              <div className="mt-6 grid gap-4 md:grid-cols-3">
                {(
                  [
                    ["Kekuatan Profil", insight.strengthsJson],
                    ["Area Pengembangan", insight.improvementAreasJson],
                    ["Potensi Karier", insight.careerPotentialJson],
                  ] as const
                ).map(([label, entries]) => (
                  <div key={label} className="rounded-xl border border-border bg-background p-4">
                    <h3 className="text-sm font-bold text-deep">{label}</h3>
                    <ul className="mt-2.5 list-inside list-disc space-y-1.5 text-xs leading-5 text-text">
                      {entries.map((entry, i) => (
                        <li key={i}>{entry}</li>
                      ))}
                    </ul>
                  </div>
                ))}
              </div>
            </article>
          )}

          {/* Section C & D: ATS Evaluation & Read-only CV Segments */}
          {extractedProfile && (
            <>
              <div id="insight-ats" className="scroll-mt-24">
                <AtsCvInsightCard profile={extractedProfile} aiNotes={insight?.cvEvaluationJson} analysisId={id} />
              </div>
              <div id="segmen-cv" className="scroll-mt-24">
                <CvSegmentsReadOnly profile={extractedProfile} />
              </div>
            </>
          )}
        </div>

        {/* Sticky Navigation Rail */}
        <aside className="space-y-5 lg:sticky lg:top-24 lg:self-start">
          <SideCard title="Daftar Bagian Laporan">
            <nav aria-label="Navigasi laporan analisis" className="flex flex-col gap-1.5 text-xs font-semibold">
              <a
                href="#rekomendasi"
                className="flex min-h-[44px] items-center justify-between rounded-xl border border-border bg-background px-3.5 py-2 text-text transition-colors hover:border-primary hover:text-deep"
              >
                <span>Rekomendasi Posisi</span>
                <span className="text-secondary">{item.recommendations.length}</span>
              </a>
              {insight && (
                <a
                  href="#career-insight"
                  className="flex min-h-[44px] items-center rounded-xl border border-border bg-background px-3.5 py-2 text-text transition-colors hover:border-primary hover:text-deep"
                >
                  Career Insight AI
                </a>
              )}
              {extractedProfile && (
                <>
                  <a
                    href="#insight-ats"
                    className="flex min-h-[44px] items-center rounded-xl border border-border bg-background px-3.5 py-2 text-text transition-colors hover:border-primary hover:text-deep"
                  >
                    Evaluasi Struktur ATS
                  </a>
                  <a
                    href="#segmen-cv"
                    className="flex min-h-[44px] items-center rounded-xl border border-border bg-background px-3.5 py-2 text-text transition-colors hover:border-primary hover:text-deep"
                  >
                    Segmen CV Asli
                  </a>
                </>
              )}
            </nav>
          </SideCard>

          <SideCard title="Langkah Selanjutnya">
            <p className="text-xs leading-5 text-secondary">
              {atsSummary && atsSummary.score >= 90
                ? "Struktur CV kamu sudah sesuai standar ATS. Gunakan hasil analisis ini untuk menyusun jadwal belajar mingguan di Career Roadmap."
                : "Gunakan hasil analisis ini sebagai sumber otomatis untuk menyusun jadwal belajar mingguan atau merapikan draf CV satu kolom."}
            </p>
            <div className="mt-4 space-y-2.5">
              <Link
                href="/dashboard/roadmap"
                className="flex min-h-[44px] w-full items-center justify-center rounded-xl bg-primary px-4 py-2.5 text-xs font-semibold text-white transition-colors hover:bg-deep"
              >
                Buat Career Roadmap
              </Link>
              {(!atsSummary || atsSummary.score < 90) && (
                <Link
                  href={`/dashboard/cv-builder?fromAnalysis=${encodeURIComponent(id)}#buat-cv-baru`}
                  className="flex min-h-[44px] w-full items-center justify-center rounded-xl border border-border bg-white px-4 py-2.5 text-xs font-semibold text-deep transition-colors hover:border-primary"
                >
                  Buka CV Builder
                </Link>
              )}
            </div>
          </SideCard>
        </aside>
      </div>
    </section>
  );
}
