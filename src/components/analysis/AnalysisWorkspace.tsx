"use client";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useCallback, useEffect, useState } from "react";
import { AtsCvInsightCard, CvSegmentsReadOnly } from "@/components/analysis/CvAtsSegments";
import { PageHeader, SideCard, StepGuide } from "@/components/shared/PageLayout";
import { ProcessingOverlay } from "@/components/shared/ProcessingOverlay";
import { normalizeProfile } from "@/lib/career/profile";
import type { Profile } from "@/lib/career/schema";
import { requestJson } from "@/lib/client-fetch";
import { folioSwal } from "@/lib/swal";

export function AnalysisWorkspace({ initialHistoryCount = 0 }: { initialHistoryCount?: number }) {
  const router = useRouter();
  const [historyCount, setHistoryCount] = useState(initialHistoryCount);
  const [profile, setProfile] = useState<Profile | null>(null);
  const [id, setId] = useState("");
  const [file, setFile] = useState<File | null>(null);
  const [busyStep, setBusyStep] = useState<"" | "upload" | "confirm" | "resume">("");
  const busy = Boolean(busyStep);

  const resume = useCallback(async (analysisId: string) => {
    setBusyStep("resume");
    try {
      const result = await requestJson<{ analysis: { sourceProfiles?: { extractedProfileJson?: unknown }[] } }>(
        `/api/career-analysis/${encodeURIComponent(analysisId)}`,
      );
      const draft = result.analysis.sourceProfiles?.[0]?.extractedProfileJson as Profile | undefined;
      if (!draft) throw new Error("Profil draft tidak tersedia.");
      setId(analysisId);
      setProfile(normalizeProfile(draft));
      void folioSwal.toast("info", "Draft segmen CV dan evaluasi ATS dimuat.");
    } catch (e) {
      await folioSwal.error("Gagal Memuat Draft", e instanceof Error ? e.message : "Gagal memuat draft.");
    } finally {
      setBusyStep("");
    }
  }, []);

  // Muat draft otomatis ketika pengguna datang dari /dashboard/analysis/history?resume=<id>
  useEffect(() => {
    if (typeof window === "undefined") return;
    const resumeId = new URLSearchParams(window.location.search).get("resume");
    if (resumeId) {
      void resume(resumeId);
    }
  }, [resume]);

  async function upload() {
    if (!file) {
      await folioSwal.warning("File Belum Dipilih", "Pilih file CV (PDF atau DOCX) terlebih dahulu.");
      return;
    }
    setBusyStep("upload");
    try {
      const data = new FormData();
      data.append("file", file);
      const result = await requestJson<{ id: string; profile: Profile }>("/api/career-analysis/upload", {
        method: "POST",
        body: data,
      });
      setId(result.id);
      setProfile(normalizeProfile(result.profile));
      setHistoryCount((count) => count + 1);
      setBusyStep("");
      await folioSwal.success(
        "CV Berhasil Dibaca!",
        "Isi CV kamu telah dipetakan per segmen beserta insight penataan standar ATS di bawah.",
      );
    } catch (e) {
      setBusyStep("");
      await folioSwal.error("Upload Gagal", e instanceof Error ? e.message : "Upload gagal.");
    }
  }

  async function confirm() {
    if (!profile) return;
    setBusyStep("confirm");
    try {
      const cleaned = normalizeProfile(profile);
      await requestJson(`/api/career-analysis/${id}`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...cleaned, confirmed: true }),
      });
      setBusyStep("");
      void folioSwal.toast("success", "Analisis selesai! Membuka hasil rekomendasi...");
      router.push(`/dashboard/analysis/${id}`);
    } catch (e) {
      setBusyStep("");
      await folioSwal.error("Analisis Gagal", e instanceof Error ? e.message : "Analisis gagal.");
    }
  }

  return (
    <section className="mx-auto max-w-6xl space-y-8 p-5 md:p-10">
      <ProcessingOverlay
        open={busy}
        title={
          busyStep === "upload"
            ? "Membaca & memetakan segmen CV..."
            : busyStep === "confirm"
              ? "Menjalankan Career Analysis..."
              : "Memuat draft CV..."
        }
        subtitle={
          busyStep === "upload"
            ? "Mengekstrak isi asli CV per segmen dan mengevaluasi keterbacaan standar ATS."
            : busyStep === "confirm"
              ? "Menghitung kecocokan katalog posisi junior dan menyusun Career Insight."
              : "Mengambil data segmen CV sebelumnya."
        }
      />

      <PageHeader
        tag="Tahap 01 · Analisis Profil & ATS"
        title="AI Career Analysis"
        description="Unggah CV PDF/DOCX untuk memetakan isi asli CV per segmen, memeriksa keterbacaan struktur ATS, lalu mencocokkannya ke katalog posisi junior."
        actions={
          <Link
            href="/dashboard/analysis/history"
            className="inline-flex min-h-[44px] items-center rounded-xl bg-primary px-5 py-2.5 text-sm font-semibold text-white shadow-sm transition-colors hover:bg-deep"
          >
            Riwayat &amp; Draft CV ({historyCount})
          </Link>
        }
      />

      <div className="grid gap-8 lg:grid-cols-[minmax(0,1fr)_300px]">
        <div className="min-w-0 space-y-8">
          {/* 1. Upload Card */}
          <div className="rounded-2xl border border-border bg-white p-6 shadow-sm">
            <div className="flex flex-wrap items-baseline justify-between gap-2">
              <div>
                <h2 className="text-lg font-bold text-text">1. Unggah Dokumen CV</h2>
                <p className="mt-1 text-xs text-secondary">Format PDF atau DOCX berbasis teks (maksimal 5 MB).</p>
              </div>
              {profile && (
                <button
                  type="button"
                  onClick={() => {
                    setProfile(null);
                    setId("");
                    setFile(null);
                  }}
                  className="min-h-[44px] rounded-xl px-3 py-2 text-xs font-semibold text-secondary hover:bg-background hover:text-text"
                >
                  Reset pilihan
                </button>
              )}
            </div>

            <label
              htmlFor="cv"
              className="mt-4 flex cursor-pointer flex-col items-center justify-center rounded-2xl border-2 border-dashed border-border bg-background px-6 py-8 text-center transition-colors hover:border-primary"
            >
              <span className="flex h-12 w-12 items-center justify-center rounded-xl bg-primary text-white">
                <svg viewBox="0 0 24 24" className="h-6 w-6" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                  <path d="M12 16V4" />
                  <path d="M7 9l5-5 5 5" />
                  <path d="M4 20h16" />
                </svg>
              </span>
              <span className="mt-3 text-sm font-semibold text-text">
                {file ? file.name : "Klik untuk memilih file CV (PDF / DOCX)"}
              </span>
              <span className="mt-1 text-xs text-secondary">
                {file ? `${(file.size / 1024).toFixed(0)} KB · siap diekstrak` : "Tersimpan privat di akunmu · isi asli tidak diubah"}
              </span>
              <input
                id="cv"
                className="sr-only"
                type="file"
                accept=".pdf,.docx,application/pdf,application/vnd.openxmlformats-officedocument.wordprocessingml.document"
                onChange={(e) => setFile(e.target.files?.[0] ?? null)}
              />
            </label>

            <div className="mt-5 flex flex-wrap items-center gap-3">
              <button
                className="min-h-[44px] rounded-xl bg-primary px-5 py-3 text-sm font-semibold text-white shadow-sm transition-colors hover:bg-deep disabled:opacity-50"
                disabled={busy}
                onClick={upload}
              >
                {busyStep === "upload" ? "Memproses..." : "Unggah & Ekstrak Segmen CV"}
              </button>
              {file && !busy && (
                <button
                  type="button"
                  onClick={() => setFile(null)}
                  className="min-h-[44px] rounded-xl border border-border bg-white px-3.5 py-2 text-xs font-medium text-secondary hover:border-primary hover:text-text"
                >
                  Hapus pilihan file
                </button>
              )}
            </div>
          </div>

          {/* 2. Extracted Segments & ATS Evaluation */}
          {profile && (
            <div className="space-y-6">
              <div className="flex flex-col justify-between gap-4 rounded-2xl border border-primary/35 bg-white p-6 shadow-sm sm:flex-row sm:items-center">
                <div>
                  <p className="text-xs font-bold text-primary">Langkah 2 Siap Dijalankan</p>
                  <h3 className="mt-1 text-base font-extrabold text-text">Lanjutkan ke Pencocokan Posisi Karier</h3>
                  <p className="mt-1 text-xs leading-5 text-secondary">
                    Periksa hasil evaluasi ATS dan segmen CV di bawah, lalu klik tombol di samping untuk menghitung skor kecocokan katalog posisi junior.
                  </p>
                </div>
                <button
                  className="min-h-[44px] shrink-0 rounded-xl bg-primary px-6 py-3 text-sm font-semibold text-white shadow-sm transition-colors hover:bg-deep disabled:opacity-50"
                  disabled={busy}
                  onClick={confirm}
                >
                  {busyStep === "confirm" ? "Menganalisis..." : "Analisis Rekomendasi Karier"}
                </button>
              </div>

              <AtsCvInsightCard profile={profile} analysisId={id} />
              <CvSegmentsReadOnly profile={profile} />

              <div className="flex justify-end">
                <button
                  className="min-h-[44px] rounded-xl bg-primary px-6 py-3 text-sm font-semibold text-white shadow-sm transition-colors hover:bg-deep disabled:opacity-50"
                  disabled={busy}
                  onClick={confirm}
                >
                  {busyStep === "confirm" ? "Menganalisis..." : "Analisis Rekomendasi Karier"}
                </button>
              </div>
            </div>
          )}
        </div>

        {/* Clean Sticky Right Sidebar */}
        <aside className="space-y-5 lg:sticky lg:top-24 lg:self-start">
          <SideCard title="Tahapan Analisis">
            <StepGuide
              current={profile ? 1 : 0}
              steps={[
                { title: "Unggah Dokumen CV", body: "Pilih file PDF atau DOCX berbasis teks." },
                { title: "Periksa Segmen & ATS", body: "Tinjau keterbacaan segmen asli dokumenmu." },
                { title: "Laporan Karier & Skor", body: "Dapatkan kecocokan posisi junior & insight pengembangan." },
              ]}
            />
          </SideCard>

          <SideCard title="Prinsip Objektivitas">
            <ul className="space-y-2 text-xs leading-5 text-secondary">
              <li>• Isi segmen dikunci sesuai teks asli CV agar penilaian akurat.</li>
              <li>• File CV disimpan di bucket privat milik akunmu.</li>
              <li>• Ingin merapikan struktur satu kolom? Gunakan <strong>CV Builder</strong> setelah analisis selesai.</li>
            </ul>
          </SideCard>
        </aside>
      </div>
    </section>
  );
}
