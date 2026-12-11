"use client";
import dynamic from "next/dynamic";
import { useEffect, useMemo, useState } from "react";
import { CvFormFields } from "@/components/cv/CvFormFields";
import { DashboardLoadingSkeleton } from "@/components/shared/DashboardLoadingSkeleton";
import { BackLink, SideCard, StatusBadge } from "@/components/shared/PageLayout";
import { ProcessingOverlay } from "@/components/shared/ProcessingOverlay";
import { requestJson } from "@/lib/client-fetch";
import { cvSectionLabels, parseDraftCvContent, type CvContent, type CvEntry, type CvSectionKey } from "@/lib/cv/constants";
import { folioSwal } from "@/lib/swal";

const CvPreview = dynamic(() => import("@/components/cv/CvPreview").then((m) => m.CvPreview), {
  ssr: false,
  loading: () => <p className="p-6 text-sm text-secondary">Memuat pratinjau kertas A4...</p>,
});

type Template = {
  id: string;
  name: string;
  description: string | null;
  templateConfigJson: { accent?: string; headingStyle?: string };
};
type Document = {
  id: string;
  title: string;
  status: string;
  templateId: string;
  generatedFileKey: string | null;
  structuredContentJson: CvContent;
  template: Template;
};

export function CvEditor({ id }: { id: string }) {
  const [templates, setTemplates] = useState<Template[]>([]);
  const [document, setDocument] = useState<Document | null>(null);
  const [title, setTitle] = useState("");
  const [templateId, setTemplateId] = useState("");
  const [content, setContent] = useState<CvContent | null>(null);
  const [tab, setTab] = useState<"edit" | "preview">("edit");
  const [busy, setBusy] = useState("");
  const [exportLang, setExportLang] = useState<"id" | "en">("id");
  const [error, setError] = useState("");
  const [suggestion, setSuggestion] = useState<{ text: string; target: string; entryId?: string } | null>(null);
  const [assistTarget, setAssistTarget] = useState("");
  const [loading, setLoading] = useState(true);
  const [downloadVersion, setDownloadVersion] = useState(Date.now());

  useEffect(() => {
    requestJson<{ document: Document; templates: Template[] }>(`/api/cv-documents/${encodeURIComponent(id)}`)
      .then((body) => {
        setDocument(body.document);
        setTemplates(body.templates);
        setTitle(body.document.title);
        setTemplateId(body.document.templateId);
        const parsed = parseDraftCvContent(body.document.structuredContentJson);
        if (!parsed) {
          throw new Error(
            "Isi dokumen CV belum lengkap atau tidak sesuai format terbaru. Buat dokumen baru dari halaman CV Builder.",
          );
        }
        setContent(parsed);
      })
      .catch((e) => setError(e instanceof Error ? e.message : "Dokumen CV tidak dapat dimuat."))
      .finally(() => setLoading(false));
  }, [id]);

  const config = useMemo(
    () => templates.find((item) => item.id === templateId)?.templateConfigJson ?? {},
    [templates, templateId],
  );
  const activeTemplateName = useMemo(
    () => templates.find((item) => item.id === templateId)?.name ?? document?.template.name ?? "-",
    [templates, templateId, document],
  );

  if (loading) return <DashboardLoadingSkeleton />;
  if (!document || !content) {
    return <p role="alert" className="mx-auto max-w-6xl p-6 text-sm text-red-700 md:p-10">{error || "Dokumen CV tidak ditemukan."}</p>;
  }

  function move(key: CvSectionKey, direction: -1 | 1) {
    if (!content) return;
    const order = [...content.sectionOrder];
    const index = order.indexOf(key);
    const next = index + direction;
    if (next < 0 || next >= order.length) return;
    [order[index], order[next]] = [order[next], order[index]];
    setContent({ ...content, sectionOrder: order });
  }

  async function save() {
    if (!content) return;
    setBusy("save");
    try {
      await requestJson(`/api/cv-documents/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ title, templateId, content }),
      });
      setDocument((current) => (current ? { ...current, generatedFileKey: null, status: "draft", title } : current));
      void folioSwal.toast("success", "Draf CV berhasil disimpan.");
    } catch (e) {
      await folioSwal.error("Gagal Menyimpan", e instanceof Error ? e.message : "Gagal menyimpan dokumen.");
    } finally {
      setBusy("");
    }
  }

  async function exportPdf() {
    if (!content) return;
    const language = await folioSwal.chooseExportLanguage();
    if (!language) return;
    setExportLang(language);
    setBusy("export");
    try {
      await requestJson(`/api/cv-documents/${id}/export`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ title, templateId, content, language }),
      });
      setDownloadVersion(Date.now());
      setDocument((current) =>
        current ? { ...current, generatedFileKey: "exported", status: "exported", title } : current,
      );
      setBusy("");
      const langLabel = language === "en" ? "Bahasa Inggris" : "Bahasa Indonesia";
      await folioSwal.success(
        `PDF (${langLabel}) Berhasil Dibuat!`,
        'Klik tombol "Unduh PDF" di kanan atas untuk mengunduh CV kamu.',
      );
    } catch (e) {
      setBusy("");
      await folioSwal.error("Ekspor PDF Gagal", e instanceof Error ? e.message : "Ekspor PDF gagal.");
    }
  }

  async function askAi(target: "summary" | "experience" | "project", entryId?: string) {
    if (!content) return;
    setBusy("ai");
    setSuggestion(null);
    try {
      const body = await requestJson<{ suggestion: { text: string } }>(`/api/cv-documents/${id}/generate-content`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ target, entryId, role: content.contact.headline }),
      });
      setSuggestion({ text: body.suggestion.text, target, entryId });
      void folioSwal.toast("info", "Saran AI siap! Periksa sebelum dipakai.");
    } catch (e) {
      await folioSwal.error("Bantuan AI Gagal", e instanceof Error ? e.message : "Bantuan AI gagal.");
    } finally {
      setBusy("");
    }
  }

  function applySuggestion() {
    if (!content || !suggestion) return;
    if (suggestion.target === "summary") setContent({ ...content, summary: suggestion.text });
    else {
      const key: CvSectionKey = suggestion.target === "experience" ? "experience" : "projects";
      setContent({
        ...content,
        [key]: (content[key] as CvEntry[]).map((item) =>
          item.id === suggestion.entryId ? { ...item, description: suggestion.text } : item,
        ),
      } as CvContent);
    }
    setSuggestion(null);
    void folioSwal.toast("success", "Saran dimasukkan ke dokumen. Jangan lupa simpan draf.");
  }

  return (
    <section className="mx-auto max-w-6xl space-y-6 p-5 md:p-10">
      <ProcessingOverlay
        open={Boolean(busy)}
        title={
          busy === "save"
            ? "Menyimpan draf CV..."
            : busy === "export"
              ? `Mengekspor PDF ATS (${exportLang === "en" ? "Bahasa Inggris" : "Bahasa Indonesia"})...`
              : "AI sedang merapikan kalimat..."
        }
        subtitle={
          busy === "save"
            ? "Menyimpan perubahan dokumen CV kamu."
            : busy === "export"
              ? exportLang === "en"
                ? "Menyesuaikan konten ke bahasa Inggris profesional dan menyusun PDF ATS."
                : "Menyimpan perubahan dan menyusun dokumen PDF sesuai ketentuan format."
              : "Menyusun ulang kalimat hanya dari fakta yang kamu tulis."
        }
      />

      {/* 1. Document Header & Actions Toolbar */}
      <div className="flex flex-wrap items-end justify-between gap-4 rounded-2xl border border-border bg-white p-6 shadow-sm">
        <div>
          <BackLink href="/dashboard/cv-builder" label="Kembali ke CV Builder" />
          <div className="mt-1 flex flex-wrap items-center gap-2.5">
            <h1 className="text-2xl font-extrabold tracking-tight text-text sm:text-3xl">{title || "Dokumen CV"}</h1>
            <StatusBadge status={document.status} />
          </div>
          <p className="mt-1 text-sm text-secondary">
            Template aktif: <span className="font-semibold text-text">{activeTemplateName}</span>
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <button
            className="min-h-[44px] rounded-xl bg-primary px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition-colors hover:bg-deep disabled:opacity-50"
            disabled={Boolean(busy)}
            onClick={save}
          >
            {busy === "save" ? "Menyimpan..." : "Simpan Draf"}
          </button>
          <button
            className="min-h-[44px] rounded-xl border border-primary bg-white px-4 py-2.5 text-sm font-semibold text-deep transition-colors hover:bg-primary hover:text-white disabled:opacity-50"
            disabled={Boolean(busy)}
            onClick={exportPdf}
          >
            {busy === "export" ? "Mengekspor..." : "Ekspor PDF ATS"}
          </button>
          {document.generatedFileKey && (
            <a
              className="inline-flex min-h-[44px] items-center rounded-xl border border-border bg-background px-4 py-2.5 text-sm font-semibold text-text transition-colors hover:border-primary hover:text-deep"
              href={`/api/cv-documents/${id}/download?download=1&v=${downloadVersion}`}
              download
            >
              Unduh PDF
            </a>
          )}
        </div>
      </div>

      {/* 2. Mode Switcher + Quick Jump */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="inline-flex rounded-xl border border-border bg-white p-1 shadow-sm">
          <button
            onClick={() => setTab("edit")}
            className={`min-h-[40px] rounded-lg px-4 py-2 text-sm font-semibold transition-colors ${
              tab === "edit" ? "bg-primary text-white shadow-sm" : "text-secondary hover:text-text"
            }`}
          >
            Editor Data CV
          </button>
          <button
            onClick={() => setTab("preview")}
            className={`min-h-[40px] rounded-lg px-4 py-2 text-sm font-semibold transition-colors ${
              tab === "preview" ? "bg-primary text-white shadow-sm" : "text-secondary hover:text-text"
            }`}
          >
            Pratinjau Kertas A4
          </button>
        </div>

        {tab === "edit" && (
          <a
            href="#bantuan-ai"
            className="inline-flex min-h-[44px] items-center rounded-xl border border-border bg-white px-4 py-2 text-xs font-semibold text-deep transition-colors hover:border-primary"
          >
            Lompat ke Bantuan Kalimat AI
          </a>
        )}
      </div>

      {/* 3. Two-Column Editor / Preview + Sticky Controls */}
      <div className="grid gap-8 lg:grid-cols-[minmax(0,1fr)_320px]">
        <div className="min-w-0 space-y-6">
          {tab === "edit" ? (
            <>
              <div className="rounded-2xl border border-border bg-white p-6 shadow-sm">
                <label className="block text-sm font-semibold text-text">
                  Judul Dokumen CV
                  <input
                    className="mt-1.5 w-full rounded-xl border-border text-sm font-normal"
                    maxLength={120}
                    value={title}
                    onChange={(e) => setTitle(e.target.value)}
                  />
                </label>

                <CvFormFields content={content} onChange={setContent} />
              </div>

              {/* Dedicated AI Writing Assistant Card */}
              <div id="bantuan-ai" className="scroll-mt-24 rounded-2xl border border-primary/30 bg-white p-6 shadow-sm">
                <div className="border-b border-border pb-4">
                  <p className="text-xs font-bold text-primary">Grounding-Checked AI</p>
                  <h2 className="mt-1 text-lg font-bold text-text">Bantuan Penyusunan Kalimat AI (Opsional)</h2>
                  <p className="mt-1 text-xs leading-5 text-secondary">
                    AI hanya merapikan tata bahasa dari fakta yang sudah kamu tulis di atas dan tidak diizinkan mengarang angka, institusi, atau sertifikat baru.
                  </p>
                </div>

                <div className="mt-5 grid gap-4 md:grid-cols-[auto_1fr]">
                  <button
                    className="min-h-[44px] rounded-xl border border-primary bg-white px-4 py-2.5 text-xs font-semibold text-deep transition-colors hover:bg-primary hover:text-white disabled:opacity-50"
                    disabled={Boolean(busy)}
                    onClick={() => askAi("summary")}
                  >
                    {busy === "ai" ? "Memproses..." : "Rapikan Ringkasan Profesional"}
                  </button>

                  <div className="flex flex-wrap items-center gap-2">
                    <select
                      className="min-h-[44px] min-w-[200px] flex-1 rounded-xl border-border text-xs"
                      value={assistTarget}
                      onChange={(e) => setAssistTarget(e.target.value)}
                    >
                      <option value="">Pilih entri pengalaman atau proyek...</option>
                      {content.experience.map((item) => (
                        <option key={item.id} value={`experience:${item.id}`}>
                          Pengalaman: {item.title || "(belum diberi judul)"}
                        </option>
                      ))}
                      {content.projects.map((item) => (
                        <option key={item.id} value={`projects:${item.id}`}>
                          Proyek: {item.title || "(belum diberi judul)"}
                        </option>
                      ))}
                    </select>
                    <button
                      className="min-h-[44px] shrink-0 rounded-xl bg-primary px-4 py-2.5 text-xs font-semibold text-white transition-colors hover:bg-deep disabled:opacity-50"
                      disabled={Boolean(busy) || !assistTarget}
                      onClick={() => {
                        const [kind, entryId] = assistTarget.split(":");
                        void askAi(kind === "experience" ? "experience" : "project", entryId);
                      }}
                    >
                      Rapikan Deskripsi
                    </button>
                  </div>
                </div>

                {suggestion && (
                  <div className="mt-5 rounded-xl border border-primary/30 bg-background p-4">
                    <p className="text-xs font-bold text-deep">Usulan Perbaikan Kalimat:</p>
                    <p className="mt-2 whitespace-pre-line text-sm leading-6 text-text">{suggestion.text}</p>
                    <div className="mt-4 flex flex-wrap items-center gap-3">
                      <button
                        className="min-h-[44px] rounded-xl bg-primary px-4 py-2 text-xs font-semibold text-white transition-colors hover:bg-deep"
                        onClick={applySuggestion}
                      >
                        Gunakan Saran Ini
                      </button>
                      <button
                        className="min-h-[44px] rounded-xl border border-border bg-white px-4 py-2 text-xs font-medium text-secondary hover:border-primary hover:text-text"
                        onClick={() => setSuggestion(null)}
                      >
                        Abaikan
                      </button>
                    </div>
                  </div>
                )}
              </div>
            </>
          ) : (
            <div className="overflow-x-auto rounded-2xl border border-border bg-background p-4 shadow-sm sm:p-6">
              <CvPreview content={content} config={config} />
            </div>
          )}
        </div>

        {/* Sticky Sidebar: Template & Section Reordering */}
        <aside className="space-y-5 lg:sticky lg:top-24 lg:self-start">
          <SideCard title="Pilih Template ATS">
            <div className="space-y-2.5">
              {templates.map((item) => (
                <button
                  key={item.id}
                  onClick={() => setTemplateId(item.id)}
                  className={`w-full rounded-xl border p-3.5 text-left text-sm transition-colors ${
                    templateId === item.id
                      ? "border-primary bg-background ring-1 ring-primary/30"
                      : "border-border hover:border-primary/40 hover:bg-background"
                  }`}
                >
                  <span className="font-semibold text-text">{item.name}</span>
                  <span className="mt-1 block text-xs leading-5 text-secondary">{item.description}</span>
                </button>
              ))}
            </div>
          </SideCard>

          <SideCard title="Urutan Segmen CV">
            <p className="mb-3 text-xs text-secondary">Atur urutan tampil segmen pada kertas A4 tanpa mengubah isi.</p>
            <ul className="space-y-2">
              {content.sectionOrder.map((key, index) => (
                <li
                  key={key}
                  className="flex items-center justify-between gap-2 rounded-xl border border-border bg-background px-3 py-2 text-sm"
                >
                  <span className="font-medium text-text">{cvSectionLabels[key]}</span>
                  <span className="flex gap-1">
                    <button
                      aria-label={`Naikkan ${cvSectionLabels[key]}`}
                      disabled={index === 0}
                      className="min-h-[44px] min-w-[44px] rounded-lg border border-border bg-white px-2.5 py-1.5 text-xs font-semibold text-text transition-colors hover:border-primary hover:text-deep disabled:opacity-30"
                      onClick={() => move(key, -1)}
                    >
                      ↑
                    </button>
                    <button
                      aria-label={`Turunkan ${cvSectionLabels[key]}`}
                      disabled={index === content.sectionOrder.length - 1}
                      className="min-h-[44px] min-w-[44px] rounded-lg border border-border bg-white px-2.5 py-1.5 text-xs font-semibold text-text transition-colors hover:border-primary hover:text-deep disabled:opacity-30"
                      onClick={() => move(key, 1)}
                    >
                      ↓
                    </button>
                  </span>
                </li>
              ))}
            </ul>
          </SideCard>

          <p className="rounded-2xl border border-amber-300 bg-white p-4 text-xs leading-5 text-amber-950">
            Periksa kembali seluruh isi CV sebelum dikirim ke perekrut. AI tidak menjamin kelulusan seleksi, dan tanggung jawab akhir isi dokumen tetap berada pada kamu.
          </p>
        </aside>
      </div>
    </section>
  );
}
