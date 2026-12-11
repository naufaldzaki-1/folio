import { existsSync } from "node:fs";
import { join } from "node:path";
import PDFDocument from "pdfkit";
import { cvContentSchema, type CvContent, type CvEntry, type CvExportLanguage, type CvSectionKey } from "./schema";
import { CV_FORMAT, lineGapFor } from "./format";

const listSections: CvSectionKey[] = ["education", "experience", "projects", "certifications", "organizations"];

// Points map 1:1 to PDF units (72 dpi), so the locked sizes are used directly.
const A4_WIDTH = 595.28;
const A4_HEIGHT = 841.89;
// 2 cm margin on every side: 1 cm = 72 / 2.54 = 28.35 pt.
const MARGIN = (CV_FORMAT.marginCm / 2.54) * 72;
const CONTENT_WIDTH = A4_WIDTH - MARGIN * 2;

// Arial only, so the font must be embedded. Liberation Sans is the
// metric-compatible fallback that Linux images ship.
const FONT_CANDIDATES: Record<string, string[]> = {
  regular: ["arial.ttf", "LiberationSans-Regular.ttf", "DejaVuSans.ttf"],
  bold: ["arialbd.ttf", "LiberationSans-Bold.ttf", "DejaVuSans-Bold.ttf"],
  italic: ["ariali.ttf", "LiberationSans-Italic.ttf", "DejaVuSans-Oblique.ttf"],
  boldItalic: ["arialbi.ttf", "LiberationSans-BoldItalic.ttf", "DejaVuSans-BoldOblique.ttf"],
};

function fontDir() {
  const fromEnv = process.env.CV_FONT_DIR;
  if (fromEnv && existsSync(fromEnv)) return fromEnv;
  for (const dir of [
    "C:\\Windows\\Fonts",
    "/usr/share/fonts/truetype/liberation",
    "/usr/share/fonts/truetype/dejavu",
    "/usr/share/fonts/liberation",
  ]) {
    if (existsSync(dir)) return dir;
  }
  return "";
}

function resolveFont(kind: keyof typeof FONT_CANDIDATES): string | null {
  const dir = fontDir();
  if (!dir) return null;
  for (const name of FONT_CANDIDATES[kind]) {
    const full = join(dir, name);
    if (existsSync(full)) return full;
  }
  return null;
}

function toBullets(description: string): string[] {
  const lines = description
    .split(/\r?\n/)
    .map((line) => line.replace(/^[\s\u2022\-–—*]+/, "").trim())
    .filter(Boolean);
  return lines.length ? lines : description.trim() ? [description.replace(/^[\s\u2022\-–—*]+/, "").trim()] : [];
}

// The lead-in before the colon is bold, e.g. "Teknik Kuliner:".
function splitLeadIn(text: string): { lead: string; rest: string } | null {
  const match = text.match(/^([^:]{1,60}):\s*(.+)$/);
  return match ? { lead: `${match[1]}:`, rest: ` ${match[2]}` } : null;
}

// Section headings aligned with contoh_format.md (ID) & ATS English (EN).
const formatLabelsByLang: Record<CvExportLanguage, Record<CvSectionKey, string>> = {
  id: {
    summary: "Tentang Saya",
    experience: "PENGALAMAN KERJA",
    education: "PENDIDIKAN",
    skills: "KEAHLIAN",
    certifications: "SERTIFIKASI",
    projects: "PROYEK & PORTOFOLIO",
    organizations: "ORGANISASI",
  },
  en: {
    summary: "ABOUT ME",
    experience: "WORK EXPERIENCE",
    education: "EDUCATION",
    skills: "SKILLS",
    certifications: "CERTIFICATIONS",
    projects: "PROJECTS & PORTFOLIO",
    organizations: "ORGANIZATIONS",
  },
};

const sectionLabel = (key: CvSectionKey, language: CvExportLanguage) =>
  formatLabelsByLang[language][key] ?? key;

export async function renderCvPdf(content: CvContent, language: CvExportLanguage = "id"): Promise<Buffer> {
  const data = cvContentSchema.parse(content);
  const size = CV_FORMAT.pointSizes;
  const gap = CV_FORMAT.spacing;

  return new Promise((resolve, reject) => {
    const doc = new PDFDocument({
      size: "A4",
      margins: { top: MARGIN, bottom: MARGIN, left: MARGIN, right: MARGIN },
      info: { Title: `CV ${data.contact.fullName}`, Author: data.contact.fullName },
    });
    const chunks: Buffer[] = [];
    doc.on("data", (chunk) => chunks.push(chunk as Buffer));
    doc.on("end", () => resolve(Buffer.concat(chunks)));
    doc.on("error", reject);

    // Register TTF family when available; otherwise use PDFKit built-in Helvetica directly.
    const regular = resolveFont("regular");
    const hasTtf = Boolean(regular);
    if (regular) {
      doc.registerFont("cv", regular);
      doc.registerFont("cv-bold", resolveFont("bold") ?? regular);
      doc.registerFont("cv-italic", resolveFont("italic") ?? regular);
      doc.registerFont("cv-bold-italic", resolveFont("boldItalic") ?? regular);
    }

    const applyFont = (kind: "regular" | "bold" | "italic", points: number) => {
      const family = hasTtf
        ? kind === "regular"
          ? "cv"
          : kind === "bold"
            ? "cv-bold"
            : "cv-italic"
        : kind === "regular"
          ? "Helvetica"
          : kind === "bold"
            ? "Helvetica-Bold"
            : "Helvetica-Oblique";
      doc.font(family).fontSize(points).fillColor(CV_FORMAT.color);
      return doc;
    };

    const drawRule = (y: number) => {
      doc
        .save()
        .strokeColor(CV_FORMAT.color)
        .lineWidth(CV_FORMAT.ruleWidth)
        .moveTo(MARGIN, y)
        .lineTo(MARGIN + CONTENT_WIDTH, y)
        .stroke()
        .restore();
    };

    const ensureSpace = (needed: number) => {
      if (doc.y + needed > A4_HEIGHT - MARGIN) {
        doc.addPage();
        doc.y = MARGIN;
        doc.x = MARGIN;
      }
    };

    // ── Header block (matches contoh_format.md lines 1–5) ──
    // Line 1: # FULL NAME (20 pt, bold, ALL CAPS, left aligned)
    applyFont("bold", size.name);
    doc.text((data.contact.fullName || "Nama Belum Diisi").toUpperCase(), MARGIN, MARGIN, {
      width: CONTENT_WIDTH,
      align: "left",
    });

    // Line 2: **Headline / Target Role** (11 pt, bold)
    if (data.contact.headline.trim()) {
      doc.y += gap.nameToContact;
      applyFont("bold", size.contact);
      doc.text(data.contact.headline.trim(), MARGIN, doc.y, {
        width: CONTENT_WIDTH,
        lineGap: lineGapFor(size.contact),
      });
    }

    // Line 3: Location | Phone | Email | Links (11 pt, regular, single line separated by " | ")
    const contactLine = [
      data.contact.location,
      data.contact.phone,
      data.contact.email,
      ...data.contact.links,
    ]
      .filter(Boolean)
      .join(" | ");
    if (contactLine) {
      doc.y += data.contact.headline.trim() ? 2 : gap.nameToContact;
      applyFont("regular", size.contact);
      doc.text(contactLine, MARGIN, doc.y, {
        width: CONTENT_WIDTH,
        lineGap: lineGapFor(size.contact),
      });
    }

    // Horizontal divider below header
    const headerRuleY = doc.y + gap.afterHeading;
    drawRule(headerRuleY);
    doc.x = MARGIN;
    doc.y = headerRuleY + gap.contactToSummary;

    const sectionHeading = (label: string) => {
      ensureSpace(gap.beforeHeading + 34);
      doc.y += gap.beforeHeading;
      applyFont("bold", size.sectionHeading);
      doc.text(label, MARGIN, doc.y, { width: CONTENT_WIDTH });
      const ruleY = doc.y + 2;
      drawRule(ruleY);
      doc.x = MARGIN;
      doc.y = ruleY + gap.afterHeading;
    };

    const bullet = (text: string) => {
      ensureSpace(size.bullet * CV_FORMAT.spacing.lineHeight * 2);
      const indent = doc.widthOfString("\u2022 ") + 2;
      const lead = splitLeadIn(text);
      applyFont("regular", size.bullet);
      doc.text("\u2022 ", MARGIN, doc.y, { continued: true, lineGap: lineGapFor(size.bullet) });
      if (lead) {
        applyFont("bold", size.bullet);
        doc.text(lead.lead, { continued: true });
        applyFont("regular", size.bullet);
        doc.text(lead.rest, { width: CONTENT_WIDTH - indent });
      } else {
        doc.text(text, { width: CONTENT_WIDTH - indent });
      }
      doc.x = MARGIN;
      doc.y += gap.betweenBullets;
    };

    // Experience / Projects / Organizations:
    // ### Role | Organization (bold)
    // *Location • Period* (italic)
    // * bullets
    const renderStandardEntry = (item: CvEntry) => {
      ensureSpace(36);
      const headerParts = [item.title.trim(), item.organization.trim()].filter(Boolean);
      const headerLine = headerParts.join(" | ");
      if (headerLine) {
        applyFont("bold", size.organization);
        doc.text(headerLine, MARGIN, doc.y, { width: CONTENT_WIDTH, lineGap: lineGapFor(size.organization) });
      }

      const metaParts = [(item.location ?? "").trim(), item.period.trim()].filter(Boolean);
      if (metaParts.length) {
        applyFont("italic", size.role);
        doc.text(metaParts.join(" \u2022 "), MARGIN, doc.y, { width: CONTENT_WIDTH, lineGap: lineGapFor(size.role) });
      }

      for (const text of toBullets(item.description)) bullet(text);
      doc.y += gap.betweenEntries;
      doc.x = MARGIN;
    };

    // Education (contoh_format.md lines 36-38):
    // **Degree / Program** | Institution
    // *Location • Period* (plus inline GPA/note or bullets)
    const renderEducationEntry = (item: CvEntry) => {
      ensureSpace(32);
      const titleText = item.title.trim();
      const orgText = item.organization.trim();
      if (titleText && orgText) {
        applyFont("bold", size.organization);
        doc.text(titleText, MARGIN, doc.y, { continued: true, lineGap: lineGapFor(size.organization) });
        applyFont("regular", size.organization);
        doc.text(` | ${orgText}`, { width: CONTENT_WIDTH });
      } else if (titleText || orgText) {
        applyFont("bold", size.organization);
        doc.text(titleText || orgText, MARGIN, doc.y, { width: CONTENT_WIDTH, lineGap: lineGapFor(size.organization) });
      }

      const bullets = toBullets(item.description);
      const isInlineNote = bullets.length === 1 && bullets[0].length <= 60;
      const metaParts = [
        (item.location ?? "").trim(),
        item.period.trim(),
        ...(isInlineNote ? [bullets[0]] : []),
      ].filter(Boolean);
      if (metaParts.length) {
        applyFont("italic", size.role);
        doc.text(metaParts.join(" \u2022 "), MARGIN, doc.y, { width: CONTENT_WIDTH, lineGap: lineGapFor(size.role) });
      }
      if (!isInlineNote) {
        for (const text of bullets) bullet(text);
      }
      doc.y += gap.betweenEntries;
      doc.x = MARGIN;
    };

    // Certifications (contoh_format.md lines 50-52):
    // * **Certificate Name** - Issuer, Year
    const renderCertificationEntry = (item: CvEntry) => {
      ensureSpace(22);
      const indent = doc.widthOfString("\u2022 ") + 2;
      const titleText = item.title.trim() || item.organization.trim();
      const tailParts = [
        item.title.trim() ? item.organization.trim() : "",
        item.period.trim(),
      ].filter(Boolean);

      applyFont("regular", size.bullet);
      doc.text("\u2022 ", MARGIN, doc.y, { continued: true, lineGap: lineGapFor(size.bullet) });
      applyFont("bold", size.bullet);
      doc.text(titleText, { continued: tailParts.length > 0 });
      if (tailParts.length > 0) {
        applyFont("regular", size.bullet);
        doc.text(` - ${tailParts.join(", ")}`, { width: CONTENT_WIDTH - indent });
      }
      doc.x = MARGIN;
      doc.y += gap.betweenBullets;
      for (const text of toBullets(item.description)) bullet(text);
    };

    for (const key of data.sectionOrder) {
      if (key === "summary") {
        const summaryText = data.summary.trim();
        if (!summaryText) continue;
        sectionHeading(sectionLabel("summary", language));
        applyFont("regular", size.summary);
        doc.text(summaryText, MARGIN, doc.y, {
          width: CONTENT_WIDTH,
          lineGap: lineGapFor(size.summary),
        });
        doc.y += gap.betweenEntries;
        continue;
      }

      if (key === "skills") {
        if (!data.skills.length) continue;
        sectionHeading(sectionLabel("skills", language));
        const hasCategorized = data.skills.some((s) => Boolean(splitLeadIn(s)));
        if (hasCategorized) {
          for (const skill of data.skills) bullet(skill);
        } else {
          applyFont("regular", size.bullet);
          doc.text(data.skills.join(", "), MARGIN, doc.y, {
            width: CONTENT_WIDTH,
            lineGap: lineGapFor(size.bullet),
          });
        }
        doc.y += gap.betweenEntries;
        continue;
      }

      if (!listSections.includes(key)) continue;
      const items = data[key as Exclude<CvSectionKey, "summary" | "skills">];
      if (!items.length) continue;

      sectionHeading(sectionLabel(key, language));
      for (const item of items) {
        if (key === "education") renderEducationEntry(item);
        else if (key === "certifications") renderCertificationEntry(item);
        else renderStandardEntry(item);
      }
    }

    doc.end();
  });
}
