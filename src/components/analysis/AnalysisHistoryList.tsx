"use client";
import Link from "next/link";
import { useMemo, useState } from "react";
import { BackLink, PageHeader, StatusBadge } from "@/components/shared/PageLayout";

type AnalysisHistoryItem = {
  id: string;
  status: string;
  createdAt: string;
  uploadedFile?: { originalFilename: string } | null;
  recommendations: { matchScore: number; jobPosition: { title: string } }[];
};

type Filter = "all" | "completed" | "draft";

export function AnalysisHistoryList({ initialHistory }: { initialHistory: AnalysisHistoryItem[] }) {
  const [filter, setFilter] = useState<Filter>("all");

  const counts = useMemo(() => {
    const completed = initialHistory.filter((item) => item.status === "completed").length;
    const draft = initialHistory.filter((item) => item.status === "pending" || item.status === "failed").length;
    return { all: initialHistory.length, completed, draft };
  }, [initialHistory]);

  const filtered = useMemo(() => {
    if (filter === "completed") return initialHistory.filter((item) => item.status === "completed");
    if (filter === "draft") return initialHistory.filter((item) => item.status === "pending" || item.status === "failed");
    return initialHistory;
  }, [initialHistory, filter]);

  return (
    <section className="mx-auto max-w-6xl space-y-6 p-5 md:p-10">
      <div>
        <BackLink href="/dashboard/analysis" label="Kembali ke Career Analysis" />
        <PageHeader
          tag="Riwayat & Draft Dokumen"
          title="Riwayat Career Analysis"
          description="Tinjau seluruh laporan analisis CV yang sudah selesai atau lanjutkan draft CV yang sempat kamu unggah."
          actions={
            <Link
              href="/dashboard/analysis"
              className="inline-flex min-h-[44px] items-center rounded-xl bg-primary px-5 py-2.5 text-sm font-semibold text-white shadow-sm transition-colors hover:bg-deep"
            >
              + Unggah CV Baru
            </Link>
          }
        />
      </div>

      {/* Filter Tabs */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap gap-2">
          {(
            [
              ["all", `Semua (${counts.all})`],
              ["completed", `Selesai (${counts.completed})`],
              ["draft", `Draft / Belum Dianalisis (${counts.draft})`],
            ] as const
          ).map(([key, label]) => (
            <button
              key={key}
              type="button"
              onClick={() => setFilter(key)}
              className={`min-h-[42px] rounded-xl px-4 py-2 text-xs font-semibold transition-colors ${
                filter === key
                  ? "bg-primary text-white shadow-sm"
                  : "border border-border bg-white text-secondary hover:border-primary hover:text-deep"
              }`}
            >
              {label}
            </button>
          ))}
        </div>
      </div>

      {/* Full-width History Card */}
      <div className="rounded-2xl border border-border bg-white p-6 shadow-sm">
        {filtered.length ? (
          <ul className="divide-y divide-border">
            {filtered.map((item) => {
              const isDraft = item.status === "pending" || item.status === "failed";
              return (
                <li
                  key={item.id}
                  className="flex flex-wrap items-center justify-between gap-4 py-4 first:pt-0 last:pb-0"
                >
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <p className="truncate text-sm font-bold text-text">
                        {item.uploadedFile?.originalFilename ?? "CV tanpa nama"}
                      </p>
                      <StatusBadge status={item.status} />
                    </div>
                    <p className="mt-1 text-xs text-secondary">
                      Diunggah {new Date(item.createdAt).toLocaleDateString("id-ID")}
                      {item.recommendations[0]
                        ? ` · Rekomendasi utama: ${item.recommendations[0].jobPosition.title} (${item.recommendations[0].matchScore}%)`
                        : " · Draft segmen CV siap dilanjutkan ke pencocokan posisi"}
                    </p>
                  </div>

                  {isDraft ? (
                    <Link
                      href={`/dashboard/analysis?resume=${encodeURIComponent(item.id)}`}
                      className="inline-flex min-h-[44px] shrink-0 items-center rounded-xl border border-primary/35 bg-background px-4 py-2 text-xs font-semibold text-deep transition-colors hover:border-primary hover:bg-primary hover:text-white"
                    >
                      Lanjutkan Analisis
                    </Link>
                  ) : (
                    <Link
                      href={`/dashboard/analysis/${item.id}`}
                      className="inline-flex min-h-[44px] shrink-0 items-center rounded-xl border border-border bg-background px-4 py-2 text-xs font-semibold text-deep transition-colors hover:border-primary hover:bg-primary hover:text-white"
                    >
                      Buka Laporan
                    </Link>
                  )}
                </li>
              );
            })}
          </ul>
        ) : (
          <div className="py-10 text-center">
            <p className="text-sm font-semibold text-text">Belum ada data pada kategori ini</p>
            <p className="mt-1 text-xs text-secondary">
              Unggah CV PDF atau DOCX di halaman Career Analysis untuk memulai.
            </p>
            <Link
              href="/dashboard/analysis"
              className="mt-4 inline-flex min-h-[44px] items-center rounded-xl bg-primary px-5 py-2.5 text-xs font-semibold text-white transition-colors hover:bg-deep"
            >
              Unggah CV Sekarang
            </Link>
          </div>
        )}
      </div>
    </section>
  );
}
