import { NextResponse } from "next/server";
import { authenticated, failureResponse } from "@/lib/api";
import { translateCvForExport } from "@/lib/cv/llm";
import { renderCvPdf } from "@/lib/cv/pdf";
import {
  cvContentSchema,
  cvExportInputSchema,
  cvExportLanguageSchema,
  type CvContent,
  type CvExportLanguage,
} from "@/lib/cv/schema";
import { prisma } from "@/lib/prisma";
import { ensurePrivateBucket, removePrivate, uploadPrivate } from "@/lib/storage";

type Context = { params: Promise<{ id: string }> };

export const runtime = "nodejs";
export const maxDuration = 60;

// Export writes the PDF to the private bucket and stores only its key. The
// download route streams the bytes; no public URL is created.
export async function POST(request: Request, context: Context) {
  const auth = await authenticated();
  if (auth.error) return auth.error;
  const id = (await context.params).id;
  try {
    const rawBody = await request.json().catch(() => null);
    let content: CvContent;
    let language: CvExportLanguage = "id";
    let draftFields: { title: string; templateId: string; structuredContentJson: CvContent } | null = null;

    if (rawBody !== null && typeof rawBody === "object" && "content" in rawBody) {
      const input = cvExportInputSchema.parse(rawBody);
      const [existing, template] = await Promise.all([
        prisma.cvDocument.findFirst({ where: { id, userId: auth.user!.id }, select: { id: true } }),
        prisma.cvTemplate.findFirst({ where: { id: input.templateId, isActive: true }, select: { id: true } }),
      ]);
      if (!existing) return NextResponse.json({ error: "Dokumen CV tidak ditemukan." }, { status: 404 });
      if (!template) throw new Error("Template CV tidak tersedia.");
      content = input.content;
      language = input.language;
      draftFields = { title: input.title, templateId: template.id, structuredContentJson: input.content };
    } else {
      language = cvExportLanguageSchema.catch("id").parse(
        rawBody && typeof rawBody === "object" && "language" in rawBody ? rawBody.language : "id",
      );
      const item = await prisma.cvDocument.findFirst({
        where: { id, userId: auth.user!.id },
        select: { structuredContentJson: true },
      });
      if (!item) return NextResponse.json({ error: "Dokumen CV tidak ditemukan." }, { status: 404 });
      content = cvContentSchema.parse(item.structuredContentJson);
    }

    const pdfContent = await translateCvForExport(content, language);
    const [, pdf] = await Promise.all([
      ensurePrivateBucket(),
      renderCvPdf(pdfContent, language),
    ]);
    const key = `cv-exports/${auth.user!.id}/${id}.pdf`;
    await uploadPrivate(key, pdf, "application/pdf");
    await prisma.cvDocument.updateMany({
      where: { id, userId: auth.user!.id },
      data: { ...(draftFields ?? {}), generatedFileKey: key, status: "exported" },
    });
    return NextResponse.json({ ok: true, size: pdf.byteLength, language });
  } catch (error) {
    console.error(
      "[cv-export] failed:",
      error instanceof Error ? `${error.name}: ${error.message}` : "unknown",
    );
    return failureResponse(error);
  }
}

// Allows the user to drop a generated file without deleting the draft.
export async function DELETE(_request: Request, context: Context) {
  const auth = await authenticated();
  if (auth.error) return auth.error;
  const id = (await context.params).id;
  const item = await prisma.cvDocument.findFirst({
    where: { id, userId: auth.user!.id },
    select: { id: true, generatedFileKey: true },
  });
  if (!item) return NextResponse.json({ error: "Dokumen CV tidak ditemukan." }, { status: 404 });
  if (item.generatedFileKey) await removePrivate([item.generatedFileKey]);
  await prisma.cvDocument.updateMany({
    where: { id, userId: auth.user!.id },
    data: { generatedFileKey: null, status: "draft" },
  });
  return NextResponse.json({ ok: true });
}
