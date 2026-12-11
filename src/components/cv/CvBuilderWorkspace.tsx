"use client";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useCallback, useEffect, useRef, useState } from "react";
import { CvFormFields } from "@/components/cv/CvFormFields";
import { DashboardLoadingSkeleton } from "@/components/shared/DashboardLoadingSkeleton";
import { CheckItem, PageHeader, SideCard, StatusBadge } from "@/components/shared/PageLayout";
import { ProcessingOverlay } from "@/components/shared/ProcessingOverlay";
import { requestJson } from "@/lib/client-fetch";
import { emptyCvContent, type CvContent } from "@/lib/cv/constants";
import { prefillCvFromAnalysis } from "@/lib/cv/prefill";
import { folioSwal } from "@/lib/swal";

type Template = { id: string; name: string; description: string | null; templateConfigJson: { accent?: string } };
type DocumentRow = {
  id: string;
  title: string;
  status: string;
  updatedAt: string;
  generatedFileKey: string | null;
  template: { name: string };
};

type InitialCvBuilderData = {
  templates: Template[];
  documents: DocumentRow[];
  analyses: { id: string; createdAt: string }[];
};

const emptyContent: CvContent = emptyCvContent();

export function CvBuilderWorkspace({ initial }: { initial?: InitialCvBuilderData }) {
  const router = useRouter();
  const [templates, setTemplates] = useState<Template[]>(initial?.templates ?? []);
  const [documents, setDocuments] = useState<DocumentRow[]>(initial?.documents ?? []);
  const [title, setTitle] = useState("");
  const [templateId, setTemplateId] = useState(initial?.templates?.[0]?.id ?? "");
  const [content, setContent] = useState<CvContent>(emptyContent);
  const [analyses, setAnalyses] = useState<{ id: string; createdAt: string }[]>(initial?.analyses ?? []);
  const [busyStep, setBusyStep] = useState<"" | "create" | "import" | "delete">("");
  const busy = Boolean(busyStep);
  const [loading, setLoading] = useState(!initial);

  useEffect(() => {
    if (initial) return;
    (async () => {
      try {
        const [templateBody, documentBody, analysisBody] = await Promise.all([
          requestJson<{ templates: Template[] }>("/api/cv-templates"),
          requestJson<{ documents: DocumentRow[] }>("/api/cv-documents"),
          requestJson<{ analyses: { id: string; createdAt: string; status: string }[] }>("/api/career-analysis"),
        ]);
        setTemplates(templateBody.templates);
        setTemplateId(templateBody.templates[0]?.id ?? "");
        setDocuments(documentBody.documents);
        setAnalyses(analysisBody.analyses.filter((item) => item.status === "completed"));
      } catch {
        void folioSwal.error("Gagal Memuat Data", "Gagal memuat data awal. Muat ulang halaman.");
      } finally {
        setLoading(false);
      }
    })();
  }, [initial]);

  const autoImportedRef = useRef(false);

  const importFromAnalysis = useCallback(async (analysisId: string, silent = false) => {
    setBusyStep("import");
    try {
      const body = await requestJson<{
        accountUser?: { name?: string | null; email?: string | null } | null;
        analysis: {
          uploadedFile?: { originalFilename?: string | null } | null;
          careerProfile?: {
            rawExtractedText?: string | null;
            extractedProfileJson?: Record<string, { value: string; evidence?: string }[]>;
          } | null;
          sourceProfiles?: {
            rawExtractedText?: string | null;
            extractedProfileJson?: Record<string, { value: string; evidence?: string }[]>;
          }[];
          recommendations?: { jobPosition?: { title?: string | null } | null }[];
          insights?: { profileSummary?: string | null }[];
        };
      }>(`/api/career-analysis/${encodeURIComponent(analysisId)}`);
      const source = body.analysis.careerProfile ?? body.analysis.sourceProfiles?.[0];
      const profile = source?.extractedProfileJson;
      const rawText = source?.rawExtractedText ?? body.analysis.sourceProfiles?.[0]?.rawExtractedText ?? "";
      if (!profile && !rawText) throw new Error("Profil analisis belum tersedia.");

      const prefilled = prefillCvFromAnalysis({
        rawText,
        profile,
        insightSummary: body.analysis.insights?.[0]?.profileSummary ?? null,
        topRole: body.analysis.recommendations?.[0]?.jobPosition?.title ?? null,
        fallbackUser: body.accountUser ?? null,
      });

      const rawFilename = body.analysis.uploadedFile?.originalFilename?.replace(/\.(pdf|docx)$/i, "").trim();
      setTitle((current) =>
        current.trim() ||
        (prefilled.contact.fullName ? `CV ${prefilled.contact.fullName}`.slice(0, 120) : rawFilename ? `CV ATS - ${rawFilename}`.slice(0, 120) : "CV ATS Baru"),
      );
      setContent(prefilled);
      setBusyStep("");
      if (silent) {
        void folioSwal.toast("success", "Seluruh data dari CV berhasil diisi otomatis. Lengkapi bagian yang masih kosong saja.");
      } else {
        await folioSwal.success(
          "Data CV Berhasil Diisi Otomatis!",
          "Nama, kontak, ringkasan, dan seluruh segmen dari CV kamu sudah dimasukkan. Cukup lengkapi bagian yang masih kosong sebelum disimpan.",
        );
      }
    } catch (e) {
      setBusyStep("");
      await folioSwal.error("Gagal Mengimpor", e instanceof Error ? e.message : "Gagal mengambil data analisis.");
    }
  }, []);

  // Isi data CV otomatis ketika diarahkan dari Career Analysis (?fromAnalysis=<id>)
  useEffect(() => {
    if (loading || autoImportedRef.current || typeof window === "undefined") return;
    const fromAnalysis = new URLSearchParams(window.location.search).get("fromAnalysis");
    if (!fromAnalysis) return;
    autoImportedRef.current = true;
    void importFromAnalysis(fromAnalysis, true).then(() => {
      document.getElementById("buat-cv-baru")?.scrollIntoView({ behavior: "smooth" });
    });
  }, [loading, importFromAnalysis]);

  async function create() {
    if (!title.trim()) {
      await folioSwal.warning("Judul Belum Diisi", 'Isi judul CV terlebih dahulu, misalnya "CV Data Analyst 2026".');
      return;
    }
    if (!templateId) {
      await folioSwal.warning("Template Belum Dipilih", "Pilih salah satu template CV.");
      return;
    }
    if (!content.contact.fullName.trim()) {
      await folioSwal.warning("Nama Lengkap Wajib Diisi", "Isi nama lengkap pada bagian kontak terlebih dahulu.");
      return;
    }
    setBusyStep("create");
    try {
      const body = await requestJson<{ id: string }>("/api/cv-documents", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ title, templateId, content }),
      });
      setBusyStep("");
      void folioSwal.toast("success", "Dokumen CV berhasil dibuat!");
      router.push(`/dashboard/cv-builder/${body.id}`);
    } catch (e) {
      setBusyStep("");
      await folioSwal.error("Gagal Membuat CV", e instanceof Error ? e.message : "Dokumen CV gagal dibuat.");
    }
  }

  async function remove(id: string) {
    const confirmed = await folioSwal.confirm({
      title: "Hapus Dokumen CV?",
      text: "Dokumen CV beserta file PDF yang sudah diekspor akan dihapus permanen.",
      confirmText: "Ya, hapus",
      cancelText: "Batal",
      danger: true,
    });
    if (!confirmed) return;
    setBusyStep("delete");
    try {
      await requestJson(`/api/cv-documents/${id}`, { method: "DELETE" });
      setBusyStep("");
      setDocuments((list) => list.filter((item) => item.id !== id));
      void folioSwal.toast("success", "Dokumen CV berhasil dihapus.");
    } catch (e) {
      setBusyStep("");
      await folioSwal.error("Gagal Menghapus", e instanceof Error ? e.message : "Gagal menghapus dokumen.");
    }
  }

  if (loading) return <DashboardLoadingSkeleton />;

  const checklist = [
    { done: Boolean(title.trim()), label: "Judul dokumen" },
    { done: Boolean(templateId), label: "Template dipilih" },
    { done: Boolean(content.contact.fullName.trim()), label: "Nama lengkap (wajib)" },
    { done: Boolean(content.contact.email.trim()), label: "Email kontak" },
    { done: Boolean(content.summary.trim()), label: "Ringkasan profesional" },
    { done: content.skills.length > 0, label: `Keterampilan (${content.skills.length})` },
    { done: content.education.length > 0, label: "Riwayat pendidikan" },
    { done: content.experience.length > 0 || content.projects.length > 0, label: "Pengalaman / proyek" },
  ];
  const completedChecks = checklist.filter((item) => item.done).length;

  return (
    <section className="mx-auto max-w-6xl space-y-8 p-5 md:p-10">
      <ProcessingOverlay
        open={busy}
        title={
          busyStep === "create"
            ? "Menyimpan dokumen CV..."
            : busyStep === "import"
              ? "Mengimpor profil analisis..."
              : "Menghapus dokumen CV..."
        }
        subtitle={
          busyStep === "create"
            ? "Menyiapkan dokumen dan membuka editor CV kamu."
            : busyStep === "import"
              ? "Mengambil data hasil Career Analysis sebagai draf awal."
              : "Menghapus dokumen dan file PDF terkait secara permanen."
        }
      />

      <PageHeader
        tag="Tahap 03 · Dokumen Satu Kolom Standar ATS"
        title="AI CV Builder"
        description="Kelola dokumen CV milikmu atau susun CV baru satu kolom ramah ATS. AI hanya merapikan kalimat dari fakta nyata yang kamu tulis."
        actions={
          documents.length > 0 ? (
            <a
              href="#buat-cv-baru"
              className="inline-flex min-h-[44px] items-center rounded-xl bg-primary px-4 py-2.5 text-xs font-semibold text-white shadow-sm transition-colors hover:bg-deep"
            >
              + Buat CV Baru
            </a>
          ) : undefined
        }
      />

      <div className="grid gap-8 lg:grid-cols-[minmax(0,1fr)_300px]">
        <div className="min-w-0 space-y-8">
          {/* 1. Saved CV Documents FIRST so returning users access their CVs immediately */}
          {documents.length > 0 && (
            <div id="dokumen-cv" className="rounded-2xl border border-border bg-white p-6 shadow-sm">
              <div className="flex items-center justify-between gap-3 border-b border-border pb-4">
                <div>
                  <h2 className="text-lg font-bold text-text">Dokumen CV Tersimpan</h2>
                  <p className="text-xs text-secondary">Buka editor untuk memperbarui isi, merapikan kalimat dengan AI, atau mengunduh PDF.</p>
                </div>
                <span className="rounded-lg border border-border bg-background px-2.5 py-1 text-xs font-semibold text-text">
                  {documents.length} dokumen
                </span>
              </div>

              <ul className="mt-2 divide-y divide-border">
                {documents.map((item) => (
                  <li key={item.id} className="flex flex-wrap items-center justify-between gap-3 py-4 last:pb-0">
                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <p className="truncate font-semibold text-text">{item.title}</p>
                        <StatusBadge status={item.status} />
                      </div>
                      <p className="mt-1 text-xs text-secondary">
                        Template {item.template.name} · Diperbarui {new Date(item.updatedAt).toLocaleDateString("id-ID")}
                      </p>
                    </div>
                    <div className="flex flex-wrap items-center gap-2">
                      {item.generatedFileKey && (
                        <a
                          className="inline-flex min-h-[44px] items-center rounded-xl border border-border bg-white px-3.5 py-2 text-xs font-semibold text-text transition-colors hover:border-primary hover:text-deep"
                          href={`/api/cv-documents/${item.id}/download?download=1`}
                          download
                        >
                          Unduh PDF
                        </a>
                      )}
                      <Link
                        className="inline-flex min-h-[44px] items-center rounded-xl border border-primary/35 bg-background px-4 py-2 text-xs font-semibold text-deep transition-colors hover:border-primary hover:bg-primary hover:text-white"
                        href={`/dashboard/cv-builder/${item.id}`}
                      >
                        Buka Editor
                      </Link>
                      <button
                        className="min-h-[44px] rounded-xl border border-transparent px-3 py-2 text-xs font-medium text-secondary transition-colors hover:border-red-300 hover:bg-white hover:text-red-700"
                        onClick={() => remove(item.id)}
                      >
                        Hapus
                      </button>
                    </div>
                  </li>
                ))}
              </ul>
            </div>
          )}

          {/* 2. New CV Setup: Title, Visual Template Picker & Analysis Import */}
          <div id="buat-cv-baru" className="scroll-mt-24 rounded-2xl border border-border bg-white p-6 shadow-sm">
            <h2 className="text-lg font-bold text-text">1. Pengaturan Dokumen CV Baru</h2>
            <p className="mt-1 text-xs text-secondary">Beri nama dokumen dan pilih tata letak template satu kolom standar ATS.</p>

            <label className="mt-5 block text-sm font-semibold text-text">
              Judul Dokumen CV
              <input
                className="mt-1.5 w-full rounded-xl border-border text-sm font-normal"
                maxLength={120}
                placeholder="Contoh: CV Junior Frontend Developer 2026"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
              />
            </label>

            <div className="mt-5">
              <p className="text-sm font-semibold text-text">Pilih Template ATS</p>
              <div className="mt-2.5 grid gap-3 sm:grid-cols-2">
                {templates.map((item) => {
                  const selected = templateId === item.id;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => setTemplateId(item.id)}
                      className={`rounded-xl border p-4 text-left transition-colors ${
                        selected
                          ? "border-primary bg-background ring-1 ring-primary/30"
                          : "border-border bg-white hover:border-primary/40"
                      }`}
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-sm font-bold text-text">{item.name}</span>
                        {selected && (
                          <span className="rounded-md bg-primary px-2 py-0.5 text-[10px] font-bold text-white">
                            Aktif
                          </span>
                        )}
                      </div>
                      {item.description && (
                        <p className="mt-1 text-xs leading-5 text-secondary">{item.description}</p>
                      )}
                    </button>
                  );
                })}
              </div>
            </div>

            {analyses.length > 0 && (
              <div className="mt-6 rounded-2xl border border-border bg-background p-4">
                <p className="text-sm font-semibold text-text">Isi Cepat dari Hasil Career Analysis (Opsional)</p>
                <p className="mt-1 text-xs text-secondary">
                  Salin pendidikan, pengalaman, proyek, dan keterampilan dari CV yang pernah kamu analisis sebagai draf awal.
                </p>
                <div className="mt-3 flex flex-wrap gap-2">
                  {analyses.map((item) => (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => importFromAnalysis(item.id)}
                      className="min-h-[44px] rounded-xl border border-border bg-white px-4 py-2 text-xs font-semibold text-deep transition-colors hover:border-primary hover:bg-primary hover:text-white"
                    >
                      Impor Analisis {new Date(item.createdAt).toLocaleDateString("id-ID")}
                    </button>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* 3. Structured CV Form Fields */}
          <div className="rounded-2xl border border-border bg-white p-6 shadow-sm">
            <div className="border-b border-border pb-4">
              <h2 className="text-lg font-bold text-text">2. Isi Data CV Terstruktur</h2>
              <p className="mt-1 text-xs text-secondary">
                Lengkapi informasi kontak, ringkasan, keterampilan, dan riwayatmu. Bantuan kalimat AI tersedia di halaman Editor setelah disimpan.
              </p>
            </div>

            <CvFormFields content={content} onChange={setContent} />

            <div className="mt-6 flex flex-wrap items-center justify-between gap-4 border-t border-border pt-5">
              <p className="text-xs text-secondary">
                Kelengkapan saat ini: <strong className="text-text">{completedChecks}/{checklist.length} bagian</strong> terisi.
              </p>
              <button
                className="min-h-[44px] rounded-xl bg-primary px-6 py-3 text-sm font-semibold text-white shadow-sm transition-colors hover:bg-deep disabled:opacity-50"
                disabled={busy}
                onClick={create}
              >
                {busy ? "Menyimpan..." : "Simpan & Buka Editor CV"}
              </button>
            </div>
          </div>
        </div>

        {/* Sticky Checklist Sidebar */}
        <aside className="space-y-5 lg:sticky lg:top-24 lg:self-start">
          <SideCard title={`Kelengkapan CV (${completedChecks}/${checklist.length})`}>
            <div className="mb-4 h-2 w-full overflow-hidden rounded-full bg-border">
              <div
                className="h-full rounded-full bg-primary transition-all"
                style={{ width: `${Math.round((completedChecks / checklist.length) * 100)}%` }}
              />
            </div>
            <ul className="space-y-2.5">
              {checklist.map((item) => (
                <CheckItem key={item.label} done={item.done} label={item.label} />
              ))}
            </ul>
            <button
              className="mt-5 min-h-[44px] w-full rounded-xl bg-primary px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition-colors hover:bg-deep disabled:opacity-50"
              disabled={busy}
              onClick={create}
            >
              {busy ? "Menyimpan..." : "Simpan & Buka Editor CV"}
            </button>
          </SideCard>

          <SideCard title="Standar Format PDF ATS">
            <ul className="space-y-2 text-xs leading-5 text-secondary">
              <li>• Tata letak murni satu kolom tanpa tabel rumit.</li>
              <li>• Font Arial hitam penuh dengan hierarki ukuran terkunci.</li>
              <li>• Margin 2 cm presisi di kertas A4 &amp; tersimpan privat.</li>
            </ul>
          </SideCard>
        </aside>
      </div>
    </section>
  );
}
