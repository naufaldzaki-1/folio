"use client";
import Link from "next/link";
import { useEffect, useState } from "react";
import { DashboardLoadingSkeleton } from "@/components/shared/DashboardLoadingSkeleton";
import { PageHeader } from "@/components/shared/PageLayout";
import { ProcessingOverlay } from "@/components/shared/ProcessingOverlay";
import { requestJson } from "@/lib/client-fetch";
import { folioSwal } from "@/lib/swal";

type Me = {
  user: { name: string; email: string; createdAt: string };
  counts: { analyses: number; roadmaps: number; documents: number };
};

export function AccountSettings({ initial }: { initial?: Me }) {
  const [me, setMe] = useState<Me | null>(initial ?? null);
  const [loading, setLoading] = useState(!initial);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    if (initial) return;
    requestJson<Me>("/api/me")
      .then(setMe)
      .catch((e) => void folioSwal.error("Gagal Memuat Akun", e instanceof Error ? e.message : "Gagal memuat data akun."))
      .finally(() => setLoading(false));
  }, [initial]);

  async function remove() {
    const confirmed = await folioSwal.confirm({
      title: "Hapus Akun & Seluruh Data?",
      text: "Semua Career Analysis, Roadmap, dokumen CV, dan file di storage milik akun ini akan dihapus permanen dan tidak bisa dikembalikan.",
      confirmText: "Ya, hapus semua",
      cancelText: "Batal",
      danger: true,
    });
    if (!confirmed) return;

    setBusy(true);
    try {
      await requestJson("/api/me", { method: "DELETE" });
      void folioSwal.toast("success", "Akun dan seluruh data berhasil dihapus.");
      window.location.href = "/";
    } catch (e) {
      setBusy(false);
      await folioSwal.error("Gagal Menghapus Data", e instanceof Error ? e.message : "Gagal menghapus data.");
    }
  }

  if (loading) return <DashboardLoadingSkeleton variant="compact" />;

  return (
    <section className="mx-auto max-w-4xl space-y-6 p-5 md:p-10">
      <ProcessingOverlay
        open={busy}
        title="Menghapus akun dan data..."
        subtitle="Menghapus seluruh dokumen di storage privat dan menutup akunmu secara permanen."
      />

      <PageHeader
        tag="Akun & Privasi"
        title="Pengaturan Akun dan Privasi"
        description="Kelola profil akun, tinjau ringkasan dokumen tersimpan, serta kontrol penuh atas privasi datamu di FOLIO."
      />

      {me && (
        <>
          <div className="overflow-hidden rounded-2xl border border-border bg-white shadow-sm">
            <div className="h-1.5 w-full bg-primary" aria-hidden="true" />
            <div className="p-6">
              <div className="flex flex-wrap items-center justify-between gap-4 border-b border-border pb-5">
                <div className="flex items-center gap-4">
                  <div className="flex h-16 w-16 shrink-0 items-center justify-center rounded-xl bg-primary text-2xl font-extrabold text-white shadow-sm">
                    {me.user.name.charAt(0).toUpperCase()}
                  </div>
                  <div className="min-w-0">
                    <div className="flex items-center gap-2">
                      <h2 className="truncate text-xl font-extrabold text-text">{me.user.name}</h2>
                      <span className="rounded-lg border border-emerald-300 bg-white px-2.5 py-0.5 text-[11px] font-bold text-emerald-800">
                        Terverifikasi
                      </span>
                    </div>
                    <p className="mt-0.5 truncate text-sm text-secondary">{me.user.email}</p>
                  </div>
                </div>
                <span className="rounded-xl bg-background px-3.5 py-2 text-xs font-semibold text-secondary">
                  Bergabung {new Date(me.user.createdAt).toLocaleDateString("id-ID")}
                </span>
              </div>

              <dl className="mt-4 divide-y divide-border text-sm">
                <div className="flex justify-between gap-4 py-3">
                  <dt className="text-secondary">Nama Lengkap</dt>
                  <dd className="font-semibold text-text">{me.user.name}</dd>
                </div>
                <div className="flex justify-between gap-4 py-3">
                  <dt className="text-secondary">Alamat Email</dt>
                  <dd className="font-semibold text-text">{me.user.email}</dd>
                </div>
                <div className="flex justify-between gap-4 pt-3">
                  <dt className="text-secondary">Tanggal Pendaftaran</dt>
                  <dd className="font-semibold text-text">
                    {new Date(me.user.createdAt).toLocaleDateString("id-ID")}
                  </dd>
                </div>
              </dl>
            </div>
          </div>

          <div className="rounded-2xl border border-border bg-white p-6 shadow-sm">
            <h2 className="text-lg font-extrabold text-text">Data yang Tersimpan di Akunmu</h2>
            <p className="mt-1 text-xs text-secondary">
              Klik salah satu kartu untuk membuka halaman fitur terkait.
            </p>
            <div className="mt-4 grid gap-4 sm:grid-cols-3">
              <Link
                href="/dashboard/analysis"
                className="group rounded-xl border border-border bg-background p-4 transition-colors hover:border-primary"
              >
                <div className="flex items-center justify-between">
                  <span className="rounded-lg bg-primary px-2.5 py-1 text-xs font-extrabold text-white">CA</span>
                  <span className="text-xs font-semibold text-deep">Buka</span>
                </div>
                <p className="mt-3 text-2xl font-extrabold text-deep">{me.counts.analyses}</p>
                <p className="mt-0.5 text-xs font-semibold text-text">Hasil Career Analysis</p>
              </Link>

              <Link
                href="/dashboard/roadmap"
                className="group rounded-xl border border-border bg-background p-4 transition-colors hover:border-primary"
              >
                <div className="flex items-center justify-between">
                  <span className="rounded-lg bg-primary px-2.5 py-1 text-xs font-extrabold text-white">RM</span>
                  <span className="text-xs font-semibold text-deep">Buka</span>
                </div>
                <p className="mt-3 text-2xl font-extrabold text-deep">{me.counts.roadmaps}</p>
                <p className="mt-0.5 text-xs font-semibold text-text">Career Roadmap</p>
              </Link>

              <Link
                href="/dashboard/cv-builder"
                className="group rounded-xl border border-border bg-background p-4 transition-colors hover:border-primary"
              >
                <div className="flex items-center justify-between">
                  <span className="rounded-lg bg-primary px-2.5 py-1 text-xs font-extrabold text-white">CV</span>
                  <span className="text-xs font-semibold text-deep">Buka</span>
                </div>
                <p className="mt-3 text-2xl font-extrabold text-deep">{me.counts.documents}</p>
                <p className="mt-0.5 text-xs font-semibold text-text">Dokumen CV ATS</p>
              </Link>
            </div>

            <div className="mt-5 rounded-xl border border-border bg-background p-4 text-xs leading-5 text-text">
              <strong>Jaminan Privasi Storage:</strong> File CV yang diunggah serta PDF yang diekspor disimpan di bucket privat Supabase (`folio-cvs`) tanpa URL publik, dan hanya dapat diakses melalui sesi akunmu yang terautentikasi.
            </div>
          </div>

          <div className="rounded-2xl border border-red-300 bg-white p-6 shadow-sm">
            <h2 className="text-lg font-extrabold text-text">Zona Berbahaya: Hapus Akun &amp; Data</h2>
            <p className="mt-1.5 text-sm leading-6 text-secondary">
              Menghapus akun akan menghapus seluruh riwayat analisis, roadmap, dokumen CV, serta file di storage milik akun ini secara permanen. Tindakan ini tidak dapat dibatalkan.
            </p>
            <button
              className="mt-4 min-h-[44px] rounded-xl border border-red-300 bg-white px-5 py-2.5 text-sm font-bold text-red-700 transition-colors hover:bg-red-600 hover:text-white disabled:opacity-50"
              disabled={busy}
              onClick={remove}
            >
              Hapus Akun dan Seluruh Data
            </button>
          </div>
        </>
      )}
    </section>
  );
}
