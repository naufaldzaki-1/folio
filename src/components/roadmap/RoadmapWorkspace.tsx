"use client";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useMemo, useRef, useState } from "react";
import { DashboardLoadingSkeleton } from "@/components/shared/DashboardLoadingSkeleton";
import { PageHeader, SideCard, StatusBadge, SummaryRow } from "@/components/shared/PageLayout";
import { ProcessingOverlay } from "@/components/shared/ProcessingOverlay";
import { requestJson } from "@/lib/client-fetch";
import { folioSwal } from "@/lib/swal";

type Category = { id: string; name: string; _count: { positions: number } };
type Position = {
  id: string;
  title: string;
  description: string;
  skills: { importanceWeight: number; isRequired: boolean; skill: { name: string } }[];
};
type Analysis = {
  id: string;
  status: string;
  createdAt: string;
  uploadedFile?: { originalFilename: string } | null;
  recommendations: { matchScore: number; jobPosition: { id: string; title: string } }[];
};
type RoadmapRow = {
  id: string;
  status: string;
  durationMonths: number;
  weeklyStudyHours: number;
  createdAt: string;
  careerAnalysis: { uploadedFile: { originalFilename: string } | null } | null;
  targetJobPosition: { title: string; category: { name: string } };
  items: { status: string; estimatedHours: number }[];
};
type Mode = "analysis" | "manual";

export type InitialData = {
  categories: Category[];
  positions: Position[];
  analyses: Analysis[];
  history: RoadmapRow[];
};

const durations = [1, 3, 6, 12];
const weeklyHours = [5, 10, 20];

export function RoadmapWorkspace({ initial }: { initial?: InitialData }) {
  const router = useRouter();
  const [categories, setCategories] = useState<Category[]>(initial?.categories ?? []);
  const [positions, setPositions] = useState<Position[]>(initial?.positions ?? []);
  const [analyses, setAnalyses] = useState<Analysis[]>(initial?.analyses ?? []);
  const [history, setHistory] = useState<RoadmapRow[]>(initial?.history ?? []);
  const [categoryId, setCategoryId] = useState(initial?.categories?.[0]?.id ?? "");
  const [positionId, setPositionId] = useState(initial?.positions?.[0]?.id ?? "");
  const [duration, setDuration] = useState(3);
  const [hours, setHours] = useState(10);
  const [mode, setMode] = useState<Mode>(initial?.analyses?.length ? "analysis" : "manual");
  const [analysisId, setAnalysisId] = useState(initial?.analyses?.[0]?.id ?? "");
  const [manualSkills, setManualSkills] = useState("");
  const [preferences, setPreferences] = useState("");
  const [busy, setBusy] = useState(false);
  const [loading, setLoading] = useState(!initial);

  useEffect(() => {
    if (initial) return;
    (async () => {
      try {
        const [categoryBody, analysisBody, historyBody] = await Promise.all([
          requestJson<{ categories: Category[] }>("/api/job-categories"),
          requestJson<{ analyses: Analysis[] }>("/api/career-analysis"),
          requestJson<{ roadmaps: RoadmapRow[] }>("/api/roadmaps"),
        ]);
        setCategories(categoryBody.categories);
        setCategoryId((current) => current || categoryBody.categories[0]?.id || "");
        const completed = analysisBody.analyses.filter((item) => item.status === "completed");
        setAnalyses(completed);
        if (completed.length) {
          setMode("analysis");
          setAnalysisId(completed[0].id);
        }
        setHistory(historyBody.roadmaps);
      } catch {
        void folioSwal.error("Gagal Memuat Katalog", "Gagal memuat data awal. Muat ulang halaman.");
      } finally {
        setLoading(false);
      }
    })();
  }, [initial]);

  const loadedCategory = useRef(initial?.categories?.[0]?.id ?? "");
  useEffect(() => {
    if (!categoryId) {
      setPositions([]);
      setPositionId("");
      return;
    }
    if (categoryId === loadedCategory.current) return;
    loadedCategory.current = categoryId;
    requestJson<{ positions: Position[] }>(`/api/job-positions?categoryId=${encodeURIComponent(categoryId)}`)
      .then((body) => {
        setPositions(body.positions);
        setPositionId(body.positions[0]?.id ?? "");
      })
      .catch(() => undefined);
  }, [categoryId]);

  const selected = useMemo(() => positions.find((item) => item.id === positionId), [positions, positionId]);
  const skills = useMemo(
    () =>
      manualSkills
        .split(/[,;\n]/)
        .map((item) => item.trim())
        .filter(Boolean),
    [manualSkills],
  );
  const selectedAnalysis = useMemo(() => analyses.find((item) => item.id === analysisId), [analyses, analysisId]);
  const selectedScore = useMemo(
    () => selectedAnalysis?.recommendations.find((item) => item.jobPosition.id === positionId) ?? null,
    [selectedAnalysis, positionId],
  );
  const totalCapacityHours = duration * 4 * hours;

  async function create() {
    if (!positionId) {
      await folioSwal.warning("Posisi Belum Dipilih", "Pilih posisi target terlebih dahulu.");
      return;
    }
    if (mode === "manual" && !skills.length) {
      await folioSwal.warning(
        "Skill Awal Kosong",
        "Isi minimal satu keterampilan awal, atau pilih hasil Career Analysis.",
      );
      return;
    }
    if (mode === "analysis" && !analysisId) {
      await folioSwal.warning(
        "Profil Analisis Belum Dipilih",
        "Pilih salah satu hasil analisis, atau gunakan input manual.",
      );
      return;
    }
    setBusy(true);
    try {
      const body = await requestJson<{ id: string }>("/api/roadmaps", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          targetJobPositionId: positionId,
          durationMonths: duration,
          weeklyStudyHours: hours,
          careerAnalysisId: mode === "analysis" ? analysisId : null,
          manualSkills: mode === "manual" ? skills : [],
          preferences,
        }),
      });
      setBusy(false);
      void folioSwal.toast("success", "Roadmap berhasil disusun!");
      router.push(`/dashboard/roadmap/${body.id}`);
    } catch (e) {
      setBusy(false);
      await folioSwal.error("Gagal Menyusun Roadmap", e instanceof Error ? e.message : "Roadmap gagal dibuat.");
    }
  }

  if (loading) return <DashboardLoadingSkeleton />;

  return (
    <section className="mx-auto max-w-6xl space-y-8 p-5 md:p-10">
      <ProcessingOverlay
        open={busy}
        title="Menyusun AI Career Roadmap..."
        subtitle="Menganalisis skill gap dan menjadwalkan rencana belajar mingguan sesuai kapasitasmu."
      />
      <PageHeader
        tag="Tahap 02 · Rencana Belajar Terukur"
        title="AI Career Roadmap"
        description="Pilih posisi target katalog, tentukan kapasitas waktu belajar, dan susun jadwal belajar mingguan berbasis skill gap profilmu."
        actions={
          history.length > 0 ? (
            <a
              href="#daftar-roadmap"
              className="inline-flex min-h-[44px] items-center rounded-xl border border-border bg-white px-4 py-2 text-xs font-semibold text-deep transition-colors hover:border-primary"
            >
              Roadmap Tersimpan ({history.length})
            </a>
          ) : undefined
        }
      />

      <div className="grid gap-8 lg:grid-cols-[minmax(0,1fr)_300px]">
        <div className="min-w-0 space-y-8">
          {/* Card 1: Target Position & Capacity */}
          <div className="rounded-2xl border border-border bg-white p-6 shadow-sm">
            <div className="flex flex-wrap items-baseline justify-between gap-2">
              <div>
                <h2 className="text-lg font-bold text-text">1. Target Karier &amp; Kapasitas Belajar</h2>
                <p className="mt-1 text-xs text-secondary">Kompetensi wajib dan bobot prioritas mengikuti posisi katalog yang dipilih.</p>
              </div>
              <span className="rounded-lg border border-primary/25 bg-background px-3 py-1 text-xs font-semibold text-deep">
                Estimasi kapasitas: {totalCapacityHours} jam
              </span>
            </div>

            <div className="mt-5 grid gap-5 md:grid-cols-2">
              <label className="block text-sm font-semibold text-text">
                Bidang Karier
                <select
                  className="mt-1.5 w-full rounded-xl border-border text-sm font-normal"
                  value={categoryId}
                  onChange={(e) => setCategoryId(e.target.value)}
                >
                  <option value="">Pilih bidang</option>
                  {categories.map((item) => (
                    <option key={item.id} value={item.id}>
                      {item.name} ({item._count.positions} posisi)
                    </option>
                  ))}
                </select>
              </label>

              <label className="block text-sm font-semibold text-text">
                Posisi Target
                <select
                  className="mt-1.5 w-full rounded-xl border-border text-sm font-normal"
                  value={positionId}
                  onChange={(e) => setPositionId(e.target.value)}
                  disabled={!positions.length}
                >
                  {positions.length ? (
                    positions.map((item) => (
                      <option key={item.id} value={item.id}>
                        {item.title}
                      </option>
                    ))
                  ) : (
                    <option value="">Pilih bidang dahulu</option>
                  )}
                </select>
              </label>

              <label className="block text-sm font-semibold text-text">
                Durasi Belajar
                <select
                  className="mt-1.5 w-full rounded-xl border-border text-sm font-normal"
                  value={duration}
                  onChange={(e) => setDuration(Number(e.target.value))}
                >
                  {durations.map((value) => (
                    <option key={value} value={value}>
                      {value} bulan
                    </option>
                  ))}
                </select>
              </label>

              <label className="block text-sm font-semibold text-text">
                Alokasi Waktu Mingguan
                <select
                  className="mt-1.5 w-full rounded-xl border-border text-sm font-normal"
                  value={hours}
                  onChange={(e) => setHours(Number(e.target.value))}
                >
                  {weeklyHours.map((value) => (
                    <option key={value} value={value}>
                      {value} jam / minggu
                    </option>
                  ))}
                </select>
              </label>
            </div>

            {selected && (
              <div className="mt-5 rounded-2xl border border-border bg-background p-4">
                <p className="text-xs font-semibold text-secondary">
                  Kompetensi katalog untuk <strong className="text-text">{selected.title}</strong> ({selected.skills.length} skill):
                </p>
                <div className="mt-2.5 flex flex-wrap gap-2">
                  {selected.skills.map((item) => (
                    <span
                      key={item.skill.name}
                      className={`rounded-lg px-3 py-1 text-xs font-medium ${
                        item.isRequired
                          ? "border border-primary/35 bg-white font-semibold text-deep"
                          : "border border-border bg-white text-secondary"
                      }`}
                    >
                      {item.skill.name} · bobot {item.importanceWeight}
                      {item.isRequired ? " (wajib)" : ""}
                    </span>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* Card 2: Skill Profile Source & Submit */}
          <div className="rounded-2xl border border-border bg-white p-6 shadow-sm">
            <h2 className="text-lg font-bold text-text">2. Sumber Profil Keterampilan</h2>
            <p className="mt-1 text-xs text-secondary">
              Pilih dasar perhitungan skill gap: dari CV yang sudah dianalisis atau daftar skill manual.
            </p>

            <div className="mt-4 inline-flex rounded-xl border border-border bg-background p-1">
              <button
                type="button"
                onClick={() => setMode("analysis")}
                disabled={!analyses.length}
                className={`min-h-[40px] rounded-lg px-4 py-2 text-xs font-semibold transition-colors ${
                  mode === "analysis" ? "bg-primary text-white shadow-sm" : "text-secondary hover:text-text"
                } disabled:opacity-50`}
              >
                Dari Hasil Career Analysis
              </button>
              <button
                type="button"
                onClick={() => setMode("manual")}
                className={`min-h-[40px] rounded-lg px-4 py-2 text-xs font-semibold transition-colors ${
                  mode === "manual" ? "bg-primary text-white shadow-sm" : "text-secondary hover:text-text"
                }`}
              >
                Input Keterampilan Manual
              </button>
            </div>

            {mode === "analysis" ? (
              analyses.length ? (
                <label className="mt-4 block text-sm font-semibold text-text">
                  Pilih Dokumen Analisis CV
                  <select
                    className="mt-1.5 w-full rounded-xl border-border text-sm font-normal"
                    value={analysisId}
                    onChange={(e) => setAnalysisId(e.target.value)}
                  >
                    {analyses.map((item) => (
                      <option key={item.id} value={item.id}>
                        {item.uploadedFile?.originalFilename ?? "CV tanpa nama"}
                        {" · "}
                        {new Date(item.createdAt).toLocaleDateString("id-ID")}
                        {item.recommendations[0]
                          ? ` · ${item.recommendations[0].matchScore}% ke ${item.recommendations[0].jobPosition.title}`
                          : ""}
                      </option>
                    ))}
                  </select>
                  <span className="mt-1 block text-xs font-normal text-secondary">
                    Skill yang sudah ditemukan di CV ini dihitung dimiliki; sisanya dijadwalkan ke dalam roadmap.
                  </span>
                </label>
              ) : (
                <p className="mt-4 rounded-xl border border-border bg-background p-4 text-sm text-secondary">
                  Belum ada analisis selesai. Gunakan input manual, atau jalankan{" "}
                  <Link className="font-semibold text-deep hover:text-primary" href="/dashboard/analysis">
                    Career Analysis
                  </Link>{" "}
                  terlebih dahulu.
                </p>
              )
            ) : (
              <div className="mt-4">
                <label className="block text-sm font-semibold text-text">
                  Keterampilan yang Kamu Miliki Saat Ini
                  <textarea
                    rows={3}
                    className="mt-1.5 w-full rounded-xl border-border text-sm font-normal"
                    placeholder="Contoh: Excel, SQL, Python, Tableau"
                    value={manualSkills}
                    onChange={(e) => setManualSkills(e.target.value)}
                  />
                  <span className="mt-1 block text-xs font-normal text-secondary">
                    Pisahkan dengan koma atau baris baru ({skills.length} keterampilan terbaca).
                  </span>
                </label>
                {skills.length > 0 && (
                  <div className="mt-2.5 flex flex-wrap gap-1.5">
                    {skills.map((skill, idx) => (
                      <span
                        key={`${skill}-${idx}`}
                        className="rounded-lg border border-primary/25 bg-background px-2.5 py-1 text-xs font-semibold text-deep"
                      >
                        {skill}
                      </span>
                    ))}
                  </div>
                )}
              </div>
            )}

            <label className="mt-5 block text-sm font-semibold text-text">
              Preferensi Belajar <span className="font-normal text-secondary">(opsional)</span>
              <input
                className="mt-1.5 w-full rounded-xl border-border text-sm font-normal"
                maxLength={300}
                placeholder="Contoh: fokus latihan proyek portofolio, belajar malam hari"
                value={preferences}
                onChange={(e) => setPreferences(e.target.value)}
              />
            </label>

            {mode === "analysis" && selected && selectedScore && selectedScore.matchScore >= 100 && (
              <p className="mt-5 rounded-xl border border-amber-300 bg-white p-4 text-sm text-amber-950">
                CV ini sudah mencapai kecocokan 100% untuk {selected.title}. Seluruh kompetensi katalog sudah terpenuhi, sehingga tidak ada skill gap untuk dijadwalkan. Silakan pilih posisi target lain.
              </p>
            )}

            <div className="mt-6 flex flex-wrap items-center justify-between gap-4 border-t border-border pt-5">
              <p className="text-xs text-secondary">
                Kompetensi diurutkan berdasarkan status wajib dan bobot kepentingan katalog.
              </p>
              <button
                className="min-h-[44px] rounded-xl bg-primary px-6 py-3 text-sm font-semibold text-white shadow-sm transition-colors hover:bg-deep disabled:opacity-50"
                disabled={busy}
                onClick={create}
              >
                {busy ? "Menyusun roadmap..." : "Susun Career Roadmap"}
              </button>
            </div>
          </div>

          {/* Card 3: Saved Roadmaps */}
          <div id="daftar-roadmap" className="scroll-mt-24 rounded-2xl border border-border bg-white p-6 shadow-sm">
            <div className="flex items-center justify-between gap-3 border-b border-border pb-4">
              <div>
                <h2 className="text-lg font-bold text-text">Roadmap Milikmu</h2>
                <p className="text-xs text-secondary">Pantau dan perbarui capaian belajar mingguanmu.</p>
              </div>
              <span className="rounded-lg border border-border bg-background px-2.5 py-1 text-xs font-semibold text-text">
                {history.length} roadmap
              </span>
            </div>

            {history.length ? (
              <ul className="mt-2 divide-y divide-border">
                {history.map((item) => {
                  const done = item.items.filter((entry) => entry.status === "completed").length;
                  const pct = item.items.length ? Math.round((done / item.items.length) * 100) : 0;
                  return (
                    <li key={item.id} className="flex flex-wrap items-center justify-between gap-4 py-4 last:pb-0">
                      <div className="min-w-0 flex-1">
                        <div className="flex flex-wrap items-center gap-2">
                          <p className="font-semibold text-text">{item.targetJobPosition.title}</p>
                          <StatusBadge status={item.status} />
                          <span className="rounded-lg border border-primary/25 bg-background px-2.5 py-0.5 text-[11px] font-semibold text-deep">
                            {pct}% selesai
                          </span>
                        </div>
                        <p className="mt-1 text-xs text-secondary">
                          {item.careerAnalysis?.uploadedFile?.originalFilename ?? "Input manual"} ·{" "}
                          {item.targetJobPosition.category.name} · {item.durationMonths} bulan · {item.weeklyStudyHours}{" "}
                          jam/minggu ({done}/{item.items.length} minggu)
                        </p>
                      </div>
                      <Link
                        className="inline-flex min-h-[44px] shrink-0 items-center rounded-xl border border-border bg-background px-4 py-2 text-xs font-semibold text-deep transition-colors hover:border-primary hover:bg-primary hover:text-white"
                        href={`/dashboard/roadmap/${item.id}`}
                      >
                        Buka Roadmap
                      </Link>
                    </li>
                  );
                })}
              </ul>
            ) : (
              <p className="mt-4 text-sm text-secondary">Belum ada roadmap tersimpan. Susun roadmap pertamamu pada formulir di atas.</p>
            )}
          </div>
        </div>

        {/* Sticky Summary Sidebar */}
        <aside className="space-y-5 lg:sticky lg:top-24 lg:self-start">
          <SideCard title="Ringkasan Rencana">
            <dl className="divide-y divide-border">
              <SummaryRow label="Bidang" value={categories.find((item) => item.id === categoryId)?.name ?? "-"} />
              <SummaryRow label="Posisi target" value={selected?.title ?? "-"} />
              <SummaryRow label="Durasi" value={`${duration} bulan`} />
              <SummaryRow label="Waktu belajar" value={`${hours} jam/minggu`} />
              <SummaryRow label="Total kapasitas" value={`${totalCapacityHours} jam`} />
              <SummaryRow
                label="Sumber profil"
                value={mode === "analysis" ? "Career Analysis" : `Manual (${skills.length} skill)`}
              />
            </dl>
            <button
              className="mt-4 min-h-[44px] w-full rounded-xl bg-primary px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition-colors hover:bg-deep disabled:opacity-50"
              disabled={busy}
              onClick={create}
            >
              {busy ? "Menyusun roadmap..." : "Susun Career Roadmap"}
            </button>
          </SideCard>
          <SideCard title="Keterangan Skill Gap">
            <ul className="space-y-2 text-xs text-secondary">
              <li className="flex items-center gap-2"><span className="h-2.5 w-2.5 rounded-full bg-emerald-600" />Sudah dimiliki di profil</li>
              <li className="flex items-center gap-2"><span className="h-2.5 w-2.5 rounded-full bg-amber-500" />Perlu diperkuat lebih lanjut</li>
              <li className="flex items-center gap-2"><span className="h-2.5 w-2.5 rounded-full bg-secondary" />Belum ditemukan di profil</li>
            </ul>
          </SideCard>
        </aside>
      </div>
    </section>
  );
}
