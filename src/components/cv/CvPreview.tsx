"use client";
import { CV_FORMAT, pointsToPixels } from "@/lib/cv/format";
import type { CvContent, CvEntry, CvSectionKey } from "@/lib/cv/constants";

const listSections: CvSectionKey[] = ["education", "experience", "projects", "certifications", "organizations"];
type Config = { accent?: string; headingStyle?: string };

const px = pointsToPixels;
const size = CV_FORMAT.pointSizes;
const gap = CV_FORMAT.spacing;
const A4 = { width: 794, minHeight: 1123 };
const margin = (CV_FORMAT.marginCm / 2.54) * 96; // 2 cm ≈ 75.6 px

function toBullets(description: string): string[] {
  const lines = description
    .split(/\r?\n/)
    .map((line) => line.replace(/^[\s•\-–—*]+/, "").trim())
    .filter(Boolean);
  return lines.length ? lines : description.trim() ? [description.replace(/^[\s•\-–—*]+/, "").trim()] : [];
}

function splitLeadIn(text: string) {
  const match = text.match(/^([^:]{1,60}):\s*(.+)$/);
  return match ? { lead: `${match[1]}:`, rest: ` ${match[2]}` } : null;
}

const formatLabels: Record<CvSectionKey, string> = {
  summary: "Tentang Saya",
  experience: "PENGALAMAN KERJA",
  education: "PENDIDIKAN",
  skills: "KEAHLIAN",
  certifications: "SERTIFIKASI",
  projects: "PROYEK & PORTOFOLIO",
  organizations: "ORGANISASI",
};

export function CvPreview({ content }: { content: CvContent; config?: Config }) {
  const entries = (key: CvSectionKey): CvEntry[] =>
    listSections.includes(key) ? (content[key] as CvEntry[]) : [];

  const contactLine = [
    content.contact.location,
    content.contact.phone,
    content.contact.email,
    ...content.contact.links,
  ]
    .filter(Boolean)
    .join(" | ");

  const body = {
    color: CV_FORMAT.color,
    fontSize: px(size.bullet),
    lineHeight: CV_FORMAT.spacing.lineHeight,
    textAlign: "left" as const,
  };

  const heading = (label: string) => (
    <h3
      style={{
        fontSize: px(size.sectionHeading),
        fontWeight: 700,
        lineHeight: CV_FORMAT.spacing.lineHeight,
        color: CV_FORMAT.color,
        marginTop: px(gap.beforeHeading),
        marginBottom: px(gap.afterHeading),
        paddingBottom: 2,
        borderBottom: `${CV_FORMAT.ruleWidth}px solid ${CV_FORMAT.color}`,
      }}
    >
      {label}
    </h3>
  );

  const renderBullets = (bullets: string[]) =>
    bullets.length > 0 ? (
      <ul style={{ margin: "2px 0 0", paddingLeft: 18, listStyleType: "disc" }}>
        {bullets.map((line, index) => {
          const lead = splitLeadIn(line);
          return (
            <li key={index} style={{ ...body, marginBottom: px(gap.betweenBullets) }}>
              {lead ? (
                <>
                  <strong>{lead.lead}</strong>
                  {lead.rest}
                </>
              ) : (
                line
              )}
            </li>
          );
        })}
      </ul>
    ) : null;

  return (
    <article
      aria-label="Pratinjau CV"
      style={{
        width: A4.width,
        minHeight: A4.minHeight,
        padding: margin,
        background: "#FFFFFF",
        color: CV_FORMAT.color,
        fontFamily: CV_FORMAT.fontFamily,
        boxShadow: "0 1px 3px rgba(0,0,0,0.12)",
        boxSizing: "border-box",
      }}
    >
      {/* Header block aligned with contoh_format.md */}
      <h2
        style={{
          fontSize: px(size.name),
          fontWeight: 700,
          lineHeight: CV_FORMAT.spacing.lineHeight,
          margin: 0,
          textTransform: "uppercase",
        }}
      >
        {content.contact.fullName || "Nama Belum Diisi"}
      </h2>

      {content.contact.headline.trim() && (
        <p style={{ ...body, fontWeight: 700, marginTop: px(gap.nameToContact), marginBottom: 0 }}>
          {content.contact.headline.trim()}
        </p>
      )}

      {contactLine && (
        <p style={{ ...body, marginTop: content.contact.headline.trim() ? 2 : px(gap.nameToContact), marginBottom: 0 }}>
          {contactLine}
        </p>
      )}

      <hr
        style={{
          border: 0,
          borderTop: `${CV_FORMAT.ruleWidth}px solid ${CV_FORMAT.color}`,
          marginTop: px(gap.afterHeading),
          marginBottom: px(gap.contactToSummary),
        }}
      />

      {/* Sections */}
      {content.sectionOrder.map((key) => {
        if (key === "summary") {
          const summaryText = content.summary.trim();
          return summaryText ? (
            <section key={key}>
              {heading(formatLabels.summary)}
              <p style={{ ...body, margin: 0 }}>{summaryText}</p>
            </section>
          ) : null;
        }

        if (key === "skills") {
          if (!content.skills.length) return null;
          const hasCategorized = content.skills.some((s) => Boolean(splitLeadIn(s)));
          return (
            <section key={key}>
              {heading(formatLabels.skills)}
              {hasCategorized ? (
                renderBullets(content.skills)
              ) : (
                <p style={{ ...body, margin: 0 }}>{content.skills.join(", ")}</p>
              )}
            </section>
          );
        }

        const items = entries(key);
        if (!items.length) return null;

        return (
          <section key={key}>
            {heading(formatLabels[key])}
            {key === "certifications" ? (
              <ul style={{ margin: 0, paddingLeft: 18, listStyleType: "disc" }}>
                {items.map((item) => {
                  const titleText = item.title.trim() || item.organization.trim();
                  const tailParts = [
                    item.title.trim() ? item.organization.trim() : "",
                    item.period.trim(),
                  ].filter(Boolean);
                  return (
                    <li key={item.id} style={{ ...body, marginBottom: px(gap.betweenBullets) }}>
                      <strong>{titleText}</strong>
                      {tailParts.length > 0 ? ` - ${tailParts.join(", ")}` : ""}
                      {renderBullets(toBullets(item.description))}
                    </li>
                  );
                })}
              </ul>
            ) : (
              <div>
                {items.map((item) => {
                  const bullets = toBullets(item.description);
                  if (key === "education") {
                    const isInlineNote = bullets.length === 1 && bullets[0].length <= 60;
                    const meta = [
                      (item.location ?? "").trim(),
                      item.period.trim(),
                      ...(isInlineNote ? [bullets[0]] : []),
                    ]
                      .filter(Boolean)
                      .join(" • ");
                    return (
                      <div key={item.id} style={{ marginBottom: px(gap.betweenEntries) }}>
                        <p style={{ ...body, margin: 0 }}>
                          <strong>{item.title.trim() || item.organization.trim()}</strong>
                          {item.title.trim() && item.organization.trim() ? ` | ${item.organization.trim()}` : ""}
                        </p>
                        {meta && (
                          <p style={{ ...body, fontStyle: "italic", margin: 0 }}>{meta}</p>
                        )}
                        {!isInlineNote && renderBullets(bullets)}
                      </div>
                    );
                  }

                  const headerLine = [item.title.trim(), item.organization.trim()].filter(Boolean).join(" | ");
                  const meta = [(item.location ?? "").trim(), item.period.trim()].filter(Boolean).join(" • ");
                  return (
                    <div key={item.id} style={{ marginBottom: px(gap.betweenEntries) }}>
                      {headerLine && (
                        <p style={{ ...body, fontWeight: 700, margin: 0 }}>{headerLine}</p>
                      )}
                      {meta && (
                        <p style={{ ...body, fontStyle: "italic", margin: 0 }}>{meta}</p>
                      )}
                      {renderBullets(bullets)}
                    </div>
                  );
                })}
              </div>
            )}
          </section>
        );
      })}
    </article>
  );
}
