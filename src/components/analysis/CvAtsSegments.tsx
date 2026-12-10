"use client";
import Link from "next/link";
import { useMemo } from "react";
import { evaluateCvAts, type AtsCheckStatus } from "@/lib/career/ats";
import type { Profile } from "@/lib/career/schema";

const segmentOrder: { key: keyof Profile; label: string; description: string }[] = [
  { key: "education", label: "Pendidikan", description: "Riwayat institusi dan jenjang studi yang tertulis di CV." },
  { key: "experience", label: "Pengalaman", description: "Pengalaman kerja, magang, atau peran relevan di CV." },
  { key: "projects", label: "Proyek & Portofolio", description: "Proyek teknis/akademik beserta bukti pengerjaan." },
  { key: "skills", label: "Keterampilan", description: "Kata kunci keahlian dan tools yang terdeteksi." },
  { key: "certifications", label: "Sertifikasi & Pelatihan", description: "Sertifikat atau kursus pendukung yang tercantum." },
];

function statusStyle(status: AtsCheckStatus) {
  if (status === "good") return { badge: "border-emerald-300 bg-white text-emerald-800", label: "Sesuai ATS" };
  if (status === "improve") return { badge: "border-amber-300 bg-white text-amber-900", label: "Perlu Diperkuat" };
  return { badge: "border-red-300 bg-white text-red-700", label: "Belum Terbaca" };
}

export function CvSegmentsReadOnly({ profile }: { profile: Profile }) {
  return (
    <div className="rounded-2xl border border-border bg-white p-6 shadow-sm">
      <div className="flex flex-wrap items-start justify-between gap-3 border-b border-border pb-4">
        <div>
          <h2 className="text-xl font-bold text-text">Isi CV per Segmen</h2>
          <p className="mt-1 text-sm text-secondary">
            Ditampilkan murni sesuai teks yang tertulis pada file CV kamu (tidak dapat diubah secara manual).
          </p>
        </div>
        <span className="inline-flex items-center gap-1.5 rounded-lg border border-border bg-background px-3 py-1 text-xs font-semibold text-deep">
          <svg viewBox="0 0 24 24" className="h-3.5 w-3.5" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
            <rect x="5" y="11" width="14" height="10" rx="2" />
            <path d="M8 11V7a4 4 0 018 0v4" />
          </svg>
          Sesuai Isi Asli CV
        </span>
      </div>

      <div className="mt-6 space-y-6">
        {segmentOrder.map(({ key, label, description }) => {
          const items = profile[key];
          return (
            <section key={key} className="rounded-xl border border-border bg-background p-5">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <h3 className="text-base font-bold text-text">{label}</h3>
                  <p className="mt-0.5 text-xs text-secondary">{description}</p>
                </div>
                <span
                  className={`rounded-lg border px-2.5 py-0.5 text-xs font-semibold ${
                    items.length > 0 ? "border-primary/30 bg-white text-deep" : "border-border bg-white text-secondary"
                  }`}
                >
                  {items.length > 0 ? `${items.length} terdeteksi` : "Tidak ditemukan"}
                </span>
              </div>

              {items.length === 0 ? (
                <p className="mt-3 rounded-xl border border-dashed border-border bg-white px-4 py-3 text-xs italic text-secondary">
                  Segmen {label.toLowerCase()} belum ditemukan di dalam teks CV ini.
                </p>
              ) : key === "skills" ? (
                <div className="mt-3.5 flex flex-wrap gap-2">
                  {items.map((entry, idx) => (
                    <span
                      key={`${entry.value}-${idx}`}
                      title={`Kutipan CV: "${entry.evidence}"`}
                      className="inline-flex items-center rounded-full border border-primary/20 bg-white px-3.5 py-1.5 text-xs font-semibold text-deep shadow-sm"
                    >
                      {entry.value}
                    </span>
                  ))}
                </div>
              ) : (
                <ul className="mt-3.5 space-y-3">
                  {items.map((entry, idx) => (
                    <li
                      key={`${key}-${idx}`}
                      className="rounded-xl border border-border bg-white p-4 shadow-sm"
                    >
                      <p className="text-sm font-semibold leading-6 text-text">{entry.value}</p>
                      <p className="mt-2 border-l-2 border-primary/50 pl-3 text-xs leading-5 text-secondary">
                        <span className="font-semibold text-deep">Kutipan CV:</span> “{entry.evidence}”
                      </p>
                    </li>
                  ))}
                </ul>
              )}
            </section>
          );
        })}
      </div>
    </div>
  );
}

export function AtsCvInsightCard({
  profile,
  aiNotes,
  analysisId,
}: {
  profile: Profile;
  aiNotes?: string[];
  analysisId?: string;
}) {
  const audit = useMemo(() => evaluateCvAts(profile), [profile]);
  const builderHref = analysisId
    ? `/dashboard/cv-builder?fromAnalysis=${encodeURIComponent(analysisId)}#buat-cv-baru`
    : "/dashboard/cv-builder";

  return (
    <div className="rounded-2xl border border-border bg-white p-6 shadow-sm">
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-border pb-5">
        <div>
          <p className="text-xs font-bold text-primary">Standar ATS</p>
          <h2 className="mt-1.5 text-xl font-bold text-text">Insight Penataan &amp; Struktur CV (ATS)</h2>
          <p className="mt-1 text-sm text-secondary">
            Evaluasi keterbacaan segmen dan kelengkapan struktur CV kamu berdasarkan standar Applicant Tracking System.
          </p>
        </div>

        <div className="rounded-xl border border-primary/25 bg-background px-5 py-3 text-right">
          <p className="text-2xl font-extrabold text-deep">{audit.score}/100</p>
          <p className="text-xs font-semibold text-deep">{audit.level}</p>
        </div>
      </div>

      <div className="mt-4 h-2 w-full overflow-hidden rounded-full bg-border">
        <div
          className="h-full rounded-full bg-primary transition-all duration-300"
          style={{ width: `${audit.score}%` }}
        />
      </div>
      <p className="mt-2 text-xs text-secondary">
        Indikator ini menilai kelengkapan struktur segmen & keterbacaan teks ATS dari CV kamu, bukan jaminan lolos seleksi.
      </p>

      {/* Per-segment ATS checklist */}
      <div className="mt-6 grid gap-3 md:grid-cols-2">
        {audit.checks.map((check) => {
          const style = statusStyle(check.status);
          return (
            <div key={check.key} className="rounded-xl border border-border bg-background p-4">
              <div className="flex items-center justify-between gap-2">
                <h3 className="text-sm font-bold text-text">{check.label}</h3>
                <span className={`shrink-0 rounded-lg border px-2.5 py-0.5 text-[11px] font-semibold ${style.badge}`}>
                  {style.label}
                </span>
              </div>
              <p className="mt-1.5 text-xs leading-5 text-secondary">{check.detail}</p>
            </div>
          );
        })}
      </div>

      {/* AI specific ATS notes when available (on AnalysisDetail) */}
      {aiNotes && aiNotes.length > 0 && (
        <div className="mt-6 rounded-xl border border-primary/25 bg-background p-4">
          <h3 className="text-sm font-bold text-deep">Catatan Evaluasi Isi CV (AI)</h3>
          <ul className="mt-2 list-inside list-disc space-y-1.5 text-xs leading-5 text-text">
            {aiNotes.map((note, idx) => (
              <li key={idx}>{note}</li>
            ))}
          </ul>
        </div>
      )}

      {/* Actionable ATS layout rules — hide rebuild CTA when ATS score is already >= 90 */}
      {audit.score >= 90 ? (
        <div className="mt-6 rounded-xl border border-emerald-300 bg-white p-4">
          <p className="text-sm font-bold text-emerald-800">Struktur CV Sudah Sesuai Standar ATS</p>
          <p className="mt-1 text-xs leading-5 text-secondary">
            Skor struktur ATS dokumen ini sudah sangat baik ({audit.score}/100). Kamu tidak perlu menyusun ulang CV dan bisa langsung fokus pada pencocokan posisi karier atau penyusunan Career Roadmap.
          </p>
        </div>
      ) : (
        <div className="mt-6 rounded-xl border border-border bg-background p-5">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h3 className="text-sm font-bold text-text">Panduan Penataan CV Sesuai Standar ATS</h3>
            <Link
              href={builderHref}
              className="inline-flex min-h-[44px] items-center rounded-xl bg-primary px-4 py-2 text-xs font-semibold text-white transition-colors hover:bg-deep"
            >
              Susun CV Standar ATS
            </Link>
          </div>
          <ul className="mt-3 space-y-2 text-xs leading-5 text-secondary">
            {audit.layoutTips.map((tip, idx) => (
              <li key={idx} className="flex gap-2">
                <span className="font-bold text-primary" aria-hidden="true">•</span>
                <span>{tip}</span>
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}
