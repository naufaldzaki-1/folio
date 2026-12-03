"use client";
import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { DashboardLoadingSkeleton } from "@/components/shared/DashboardLoadingSkeleton";
import { BackLink, SideCard, StatTile, StatusBadge } from "@/components/shared/PageLayout";
import { requestJson } from "@/lib/client-fetch";
import { folioSwal } from "@/lib/swal";

type Gap = {
  skillId: string;
  name: string;
  status: "owned" | "improve" | "missing";
  priority: string;
  importanceWeight: number;
  isRequired: boolean;
  reason: string;
  evidence: string;
  estimatedHours: number;
  covered: boolean;
};
type Snapshot = {
  targetPosition: { title: string; category: string };
  source: { kind: string; label?: string; note: string };
  capacity: {
    durationMonths: number;
    weeklyStudyHours: number;
    totalWeeks: number;
    capacityHours: number;
    requiredHours: number;
    coveredHours: number;
    leftoverWeeks: number;
  };
  gaps: Gap[];
  notes: string[];
};
type Item = {
  id: string;
  title: string;
  description: string;
  periodNumber: number;
  estimatedHours: number;
  expectedOutcome: string;
  status: string;
};
type Roadmap = {
  id: string;
  status: string;
  durationMonths: number;
  weeklyStudyHours: number;
  roadmapJson: Snapshot;
  items: Item[];
  targetJobPosition: { title: string; category: { name: string } };
};

const statusLabel: Record<string, string> = {
  not_started: "Belum dimulai",
  in_progress: "Sedang berlangsung",
  completed: "Selesai",
};
const gapLabel: Record<Gap["status"], string> = {
  owned: "Sudah dimiliki",
  improve: "Perlu ditingkatkan",
  missing: "Belum ditemukan",
};

export function RoadmapDetail({ id }: { id: string }) {
  const [roadmap, setRoadmap] = useState<Roadmap | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [saving, setSaving] = useState("");
  const [weekFilter, setWeekFilter] = useState<"all" | "not_started" | "in_progress" | "completed">("all");

  useEffect(() => {
    requestJson<{ roadmap: Roadmap }>(`/api/roadmaps/${encodeURIComponent(id)}`)
      .then((body) => setRoadmap(body.roadmap))
      .catch((e) => setError(e instanceof Error ? e.message : "Roadmap tidak dapat dimuat."))
      .finally(() => setLoading(false));
  }, [id]);

  const progress = useMemo(() => {
    if (!roadmap) return { done: 0, inProgress: 0, total: 0, hours: 0 };
    return {
      done: roadmap.items.filter((item) => item.status === "completed").length,
      inProgress: roadmap.items.filter((item) => item.status === "in_progress").length,
      total: roadmap.items.length,
      hours: roadmap.items
        .filter((item) => item.status === "completed")
        .reduce((sum, item) => sum + item.estimatedHours, 0),
    };
  }, [roadmap]);

  async function setStatus(item: Item, status: string) {
    if (item.status === status) return;
    const previousStatus = item.status;
    setSaving(item.id);
    setError("");
    setRoadmap((current) => {
      if (!current) return current;
      const items = current.items.map((entry) => (entry.id === item.id ? { ...entry, status } : entry));
      const allDone = items.length > 0 && items.every((entry) => entry.status === "completed");
      return { ...current, status: allDone ? "completed" : "active", items };
    });
    try {
      await requestJson(`/api/roadmaps/${id}/items/${item.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status }),
      });
      void folioSwal.toast("success", `Minggu ${item.periodNumber}: ${statusLabel[status]}`);
    } catch (e) {
      setRoadmap((current) => {
        if (!current) return current;
        const items = current.items.map((entry) =>
          entry.id === item.id ? { ...entry, status: previousStatus } : entry,
        );
        const allDone = items.length > 0 && items.every((entry) => entry.status === "completed");
        return { ...current, status: allDone ? "completed" : "active", items };
      });
      await folioSwal.error("Gagal Menyimpan Status", e instanceof Error ? e.message : "Status gagal disimpan.");
    } finally {
      setSaving("");
    }
  }

  if (loading) return <DashboardLoadingSkeleton />;
  if (error && !roadmap) return <p role="alert" className="mx-auto max-w-6xl p-6 text-sm text-red-700 md:p-10">{error}</p>;
  if (!roadmap) return <p className="mx-auto max-w-6xl p-6 text-sm text-secondary md:p-10">Roadmap tidak ditemukan.</p>;

  const snapshot = roadmap.roadmapJson;
  const percent = progress.total ? Math.round((progress.done / progress.total) * 100) : 0;
  const filteredItems = roadmap.items.filter((item) => (weekFilter === "all" ? true : item.status === weekFilter));

  return (
    <section className="mx-auto max-w-6xl space-y-6 p-5 md:p-10">
      {/* 1. Roadmap Header + Overall Progress Bar */}
      <div className="rounded-2xl border border-border bg-white p-6 shadow-sm">
        <BackLink href="/dashboard/roadmap" label="Kembali ke Career Roadmap" />
        <div className="mt-1 flex flex-wrap items-center justify-between gap-4">
          <div>
            <div className="flex flex-wrap items-center gap-2.5">
              <h1 className="text-2xl font-extrabold tracking-tight text-text sm:text-3xl">
                {roadmap.targetJobPosition.title}
              </h1>
              <StatusBadge
                status={roadmap.status}
                label={roadmap.status === "completed" ? "Roadmap Selesai" : "Roadmap Aktif"}
              />
            </div>
            <p className="mt-1 text-sm text-secondary">
              {snapshot.targetPosition.category} · Durasi {snapshot.capacity.durationMonths} bulan ·{" "}
              {snapshot.capacity.weeklyStudyHours} jam/minggu
            </p>
          </div>
          <Link
            href="/dashboard/cv-builder"
            className="inline-flex min-h-[44px] items-center rounded-xl border border-border bg-background px-4 py-2.5 text-sm font-semibold text-deep transition-colors hover:border-primary hover:bg-white"
          >
            Perbarui CV di Builder
          </Link>
        </div>

        <div className="mt-5">
          <div className="flex items-baseline justify-between text-xs font-semibold text-secondary">
            <span>Progres Penyelesaian Mingguan</span>
            <span className="text-sm font-extrabold text-deep">{percent}%</span>
          </div>
          <div className="mt-2 h-2.5 w-full overflow-hidden rounded-full bg-border">
            <div className="h-full rounded-full bg-primary transition-all duration-300" style={{ width: `${percent}%` }} />
          </div>
        </div>
      </div>

      {/* 2. KPI Metrics Strip */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatTile
          label="Minggu Selesai"
          value={`${progress.done} / ${progress.total} Minggu`}
          sub={progress.inProgress > 0 ? `${progress.inProgress} minggu sedang berlangsung` : "Klik status di tiap kartu minggu"}
          highlight={percent === 100}
        />
        <StatTile
          label="Jam Belajar Tercatat"
          value={`${progress.hours} Jam`}
          sub={`Dari ${snapshot.capacity.coveredHours} jam terjadwal`}
        />
        <StatTile
          label="Kapasitas Rencana"
          value={`${snapshot.capacity.coveredHours} / ${snapshot.capacity.capacityHours} Jam`}
          sub={`Total kebutuhan skill gap: ${snapshot.capacity.requiredHours} jam`}
        />
        <StatTile
          label="Sumber Profil Skill"
          value={snapshot.source.kind === "analysis" ? "Career Analysis" : "Input Manual"}
          sub={snapshot.source.label ?? " Evaluasi berbasis katalog"}
        />
      </div>

      {/* 3. Two-Column Actionable Plan + Sticky Navigation */}
      <div className="grid gap-8 lg:grid-cols-[minmax(0,1fr)_280px]">
        <div className="min-w-0 space-y-6">
          {error && (
            <p role="alert" className="rounded-xl border border-red-300 bg-white p-4 text-sm text-red-800">
              {error}
            </p>
          )}

          {/* Section A: Weekly Action Plan FIRST so returning learners act immediately */}
          <div id="rencana-mingguan" className="scroll-mt-24 rounded-2xl border border-border bg-white p-6 shadow-sm">
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-border pb-4">
              <div>
                <h2 className="text-lg font-bold text-text">Rencana Belajar Mingguan</h2>
                <p className="text-xs text-secondary">Perbarui status setiap minggu untuk mencatat progres belajarmu.</p>
              </div>
              <div className="flex flex-wrap gap-1.5">
                {(
                  [
                    ["all", `Semua (${roadmap.items.length})`],
                    ["not_started", "Belum dimulai"],
                    ["in_progress", "Berlangsung"],
                    ["completed", `Selesai (${progress.done})`],
                  ] as const
                ).map(([key, label]) => (
                  <button
                    key={key}
                    type="button"
                    onClick={() => setWeekFilter(key)}
                    className={`min-h-[40px] rounded-xl px-3 py-1.5 text-xs font-semibold transition-colors ${
                      weekFilter === key
                        ? "bg-primary text-white shadow-sm"
                        : "border border-border bg-background text-secondary hover:border-primary hover:text-deep"
                    }`}
                  >
                    {label}
                  </button>
                ))}
              </div>
            </div>

            {filteredItems.length > 0 ? (
              <ul className="mt-5 space-y-4">
                {filteredItems.map((item) => (
                  <li
                    key={item.id}
                    className={`rounded-2xl border p-5 transition-colors ${
                      item.status === "completed"
                        ? "border-primary/40 bg-background"
                        : "border-border bg-white"
                    }`}
                  >
                    <div className="flex flex-wrap items-start justify-between gap-3">
                      <div>
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="inline-block rounded-lg border border-primary/25 bg-background px-2.5 py-0.5 text-[11px] font-bold text-deep">
                            Minggu {item.periodNumber}
                          </span>
                          <StatusBadge status={item.status} />
                        </div>
                        <h3 className="mt-2 text-base font-bold text-text">{item.title}</h3>
                      </div>
                      <span className="rounded-lg border border-border bg-background px-3 py-1 text-xs font-semibold text-deep">
                        Estimasi {item.estimatedHours} jam
                      </span>
                    </div>

                    <p className="mt-2.5 text-sm leading-6 text-secondary">{item.description}</p>
                    <div className="mt-3 rounded-xl border border-border bg-background px-3.5 py-2.5 text-xs leading-5 text-text">
                      <span className="font-bold text-deep">Target capaian: </span>
                      {item.expectedOutcome}
                    </div>

                    <div className="mt-4 flex flex-wrap items-center gap-2 border-t border-border pt-3.5">
                      {(["not_started", "in_progress", "completed"] as const).map((status) => (
                        <button
                          key={status}
                          disabled={saving === item.id}
                          onClick={() => setStatus(item, status)}
                          className={`min-h-[44px] rounded-xl px-3.5 py-2 text-xs font-semibold transition-colors disabled:opacity-50 ${
                            item.status === status
                              ? "bg-primary text-white shadow-sm"
                              : "border border-border bg-white text-secondary hover:border-primary/40 hover:text-deep"
                          }`}
                        >
                          {statusLabel[status]}
                        </button>
                      ))}
                      {saving === item.id && <span className="text-xs text-secondary">Menyimpan...</span>}
                    </div>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="mt-5 rounded-xl border border-dashed border-border bg-background p-6 text-center text-sm text-secondary">
                Tidak ada aktivitas mingguan dengan status filter ini.
              </p>
            )}

            {snapshot.notes.length > 0 && (
              <div className="mt-6 rounded-xl border border-border bg-background p-4">
                <p className="text-xs font-bold text-text">Catatan Kapasitas Jadwal</p>
                <ul className="mt-2 list-inside list-disc space-y-1 text-xs leading-5 text-secondary">
                  {snapshot.notes.map((note, idx) => (
                    <li key={idx}>{note}</li>
                  ))}
                </ul>
              </div>
            )}
          </div>

          {/* Section B: Skill Gap Table */}
          <div id="skill-gap" className="scroll-mt-24 rounded-2xl border border-border bg-white p-6 shadow-sm">
            <h2 className="text-lg font-bold text-text">Analisis Skill Gap Katalog</h2>
            <p className="mt-1 text-xs leading-5 text-secondary">
              {snapshot.source.note} Label &quot;Belum ditemukan&quot; berarti belum tercatat pada data profil yang dipakai, bukan berarti kamu tidak menguasainya.
            </p>

            <div className="mt-4 overflow-x-auto rounded-xl border border-border">
              <table className="w-full min-w-[640px] text-left text-sm">
                <thead className="bg-background text-xs font-bold text-secondary">
                  <tr>
                    <th className="px-4 py-3">Kompetensi</th>
                    <th className="px-4 py-3">Status</th>
                    <th className="px-4 py-3">Prioritas</th>
                    <th className="px-4 py-3">Jam</th>
                    <th className="px-4 py-3">Alasan &amp; Bukti</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border">
                  {snapshot.gaps.map((gap) => (
                    <tr key={gap.skillId} className="align-top transition-colors hover:bg-background/60">
                      <td className="px-4 py-3.5 font-semibold text-text">
                        {gap.name}
                        {gap.isRequired && (
                          <span className="ml-1.5 rounded border border-primary/25 bg-background px-1.5 py-0.5 text-[10px] font-bold text-deep">
                            wajib
                          </span>
                        )}
                        <span className="mt-0.5 block text-xs font-normal text-secondary">
                          bobot {gap.importanceWeight}/5
                        </span>
                      </td>
                      <td className="px-4 py-3.5">
                        <span
                          className={`inline-block rounded-lg border bg-white px-2.5 py-1 text-xs font-semibold ${
                            gap.status === "owned"
                              ? "border-emerald-300 text-emerald-800"
                              : gap.status === "improve"
                                ? "border-amber-300 text-amber-900"
                                : "border-border text-secondary"
                          }`}
                        >
                          {gapLabel[gap.status]}
                        </span>
                      </td>
                      <td className="px-4 py-3.5 text-xs font-medium text-text">
                        {gap.priority}
                        {!gap.covered && gap.status !== "owned" && (
                          <span className="mt-1 block text-[11px] font-normal text-amber-800">
                            Di luar kapasitas durasi ini
                          </span>
                        )}
                      </td>
                      <td className="px-4 py-3.5 text-xs font-semibold text-text">
                        {gap.estimatedHours ? `${gap.estimatedHours}j` : "-"}
                      </td>
                      <td className="px-4 py-3.5 text-xs leading-5 text-secondary">
                        <p className="text-text">{gap.reason}</p>
                        {gap.evidence && <p className="mt-1 italic text-secondary">Bukti: “{gap.evidence}”</p>}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>

        {/* Sticky Navigation & Planning Notes */}
        <aside className="space-y-5 lg:sticky lg:top-24 lg:self-start">
          <SideCard title="Navigasi Halaman">
            <nav aria-label="Navigasi detail roadmap" className="flex flex-col gap-1.5 text-xs font-semibold">
              <a
                href="#rencana-mingguan"
                className="flex min-h-[44px] items-center justify-between rounded-xl border border-border bg-background px-3.5 py-2 text-text transition-colors hover:border-primary hover:text-deep"
              >
                <span>Rencana Mingguan</span>
                <span className="text-secondary">{progress.done}/{progress.total}</span>
              </a>
              <a
                href="#skill-gap"
                className="flex min-h-[44px] items-center justify-between rounded-xl border border-border bg-background px-3.5 py-2 text-text transition-colors hover:border-primary hover:text-deep"
              >
                <span>Analisis Skill Gap</span>
                <span className="text-secondary">{snapshot.gaps.length}</span>
              </a>
            </nav>
          </SideCard>

          <SideCard title="Catatan Perencanaan">
            <p className="text-xs leading-5 text-secondary">
              Roadmap ini adalah rencana belajar terukur, bukan jaminan diterima kerja. Estimasi jam merupakan panduan alokasi waktu belajar.
            </p>
            <Link
              href="/dashboard/cv-builder"
              className="mt-4 flex min-h-[44px] w-full items-center justify-center rounded-xl bg-primary px-4 py-2.5 text-xs font-semibold text-white transition-colors hover:bg-deep"
            >
              Tambahkan Skill Baru ke CV
            </Link>
          </SideCard>
        </aside>
      </div>
    </section>
  );
}
