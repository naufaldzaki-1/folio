import { emptyCvContent, type CvContent, type CvEntry } from "./constants";

type EvidenceItem = { value: string; evidence?: string };

export type AnalysisPrefillInput = {
  rawText?: string | null;
  profile?: {
    education?: EvidenceItem[];
    experience?: EvidenceItem[];
    projects?: EvidenceItem[];
    skills?: EvidenceItem[];
    certifications?: EvidenceItem[];
  } | null;
  insightSummary?: string | null;
  topRole?: string | null;
  fallbackUser?: { name?: string | null; email?: string | null } | null;
};

const DATE_RANGE_RE =
  /(?:\b(?:Jan(?:uari|uary)?|Feb(?:ruari|ruary)?|Mar(?:et|ch)?|Apr(?:il)?|Mei|May|Jun(?:i|e)?|Jul(?:i|y)?|Agt|Agu(?:stus)?|Aug(?:ust)?|Sep(?:tember)?|Okt|Oct(?:ober)?|Nov(?:ember)?|Des|Dec(?:ember)?)\s+\d{4}|\b(?:19|20)\d{2})\s*(?:[-–—]|s\.?d\.?|sampai|to)\s*(?:(?:Jan(?:uari|uary)?|Feb(?:ruari|ruary)?|Mar(?:et|ch)?|Apr(?:il)?|Mei|May|Jun(?:i|e)?|Jul(?:i|y)?|Agt|Agu(?:stus)?|Aug(?:ust)?|Sep(?:tember)?|Okt|Oct(?:ober)?|Nov(?:ember)?|Des|Dec(?:ember)?)\s+\d{4}|(?:19|20)\d{2}|Sekarang|Saat\s+ini|Present|Now)\b/i;

const SINGLE_YEAR_RE = /\b(19|20)\d{2}\b/;

const SECTION_HEADING_RE =
  /^(?:tentang\s+saya|profil(?:\s+singkat)?|ringkasan(?:\s+profesional)?|about\s+me|summary|profile|pengalaman(?:\s+kerja|\s+organisasi)?|work\s+experience|experience|pendidikan|education|keahlian|keterampilan|skills?|proyek|projects?|portofolio|portfolio|sertifikasi|certifications?|organisasi|organizations?)\s*:?$/i;

const SUMMARY_HEADING_RE =
  /^(?:tentang\s+saya|profil(?:\s+singkat)?|ringkasan(?:\s+profesional)?|about\s+me|summary|professional\s+summary|profile)\s*:?$/i;

function extractContactFromRaw(rawText: string, fallbackUser?: { name?: string | null; email?: string | null } | null) {
  const lines = rawText
    .split(/\r?\n/)
    .map((line) => line.replace(/\s+/g, " ").trim())
    .filter(Boolean);

  const headerLines = lines.slice(0, 12);
  const headerBlock = headerLines.join("\n");

  const emailMatch = rawText.match(/[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}/);
  const email = (emailMatch?.[0] ?? fallbackUser?.email ?? "").trim().slice(0, 160);

  const phoneMatch = rawText.match(/(?:\+62|62|0)[\s.-]?8\d{1,3}[\s.-]?\d{3,4}[\s.-]?\d{3,5}/);
  const phone = (phoneMatch?.[0] ?? "").replace(/\s+/g, " ").trim().slice(0, 40);

  const linkMatches = [
    ...(rawText.match(/(?:https?:\/\/)?(?:www\.)?(?:linkedin\.com\/in\/[^\s|,;)]+|github\.com\/[^\s|,;)]+|gitlab\.com\/[^\s|,;)]+|behance\.net\/[^\s|,;)]+|dribbble\.com\/[^\s|,;)]+|portfolio[^\s|,;)]*)/gi) ?? []),
    ...(rawText.match(/https?:\/\/[^\s|,;)]+/gi) ?? []),
  ];
  const links: string[] = [];
  const seenLinks = new Set<string>();
  for (const raw of linkMatches) {
    const cleaned = raw.replace(/[.,;)]+$/, "").trim();
    const norm = cleaned.toLowerCase().replace(/^https?:\/\/(www\.)?/, "");
    if (!cleaned || seenLinks.has(norm) || cleaned.includes("@")) continue;
    seenLinks.add(norm);
    links.push(cleaned.slice(0, 200));
    if (links.length >= 5) break;
  }

  // Name: first short non-contact, non-heading line in the top 5 lines
  let fullName = "";
  let nameIndex = -1;
  for (let i = 0; i < Math.min(5, headerLines.length); i++) {
    const line = headerLines[i].replace(/^#+\s*/, "").trim();
    if (!line || line.length < 3 || line.length > 70) continue;
    if (/@|http|linkedin|github|\d{5,}|curriculum\s+vitae|^cv$/i.test(line)) continue;
    if (SECTION_HEADING_RE.test(line)) continue;
    if (/^[A-Za-zÀ-ÿ'.,\s-]+$/.test(line) && line.split(/\s+/).length <= 6) {
      fullName = line;
      nameIndex = i;
      break;
    }
  }
  if (!fullName && fallbackUser?.name) {
    fullName = fallbackUser.name.trim();
  }

  // Headline: line right after name if it is not contact info or a section heading
  let headline = "";
  if (nameIndex >= 0 && nameIndex + 1 < headerLines.length) {
    const next = headerLines[nameIndex + 1].replace(/^\*+|\*+$/g, "").trim();
    if (
      next &&
      next.length >= 4 &&
      next.length <= 140 &&
      !/@|http|linkedin|github|\+62|08\d{2}/i.test(next) &&
      !SECTION_HEADING_RE.test(next)
    ) {
      headline = next;
    }
  }

  // Location: look in header lines for city/province segment
  let location = "";
  const cityRe =
    /\b(?:Jakarta(?:\s+(?:Selatan|Pusat|Barat|Timur|Utara))?|Bandung|Surabaya|Semarang|Yogyakarta|Jogja|Medan|Makassar|Bekasi|Depok|Tangerang(?:\s+Selatan)?|Bogor|Malang|Solo|Surakarta|Denpasar|Bali|Palembang|Balikpapan|Kudus|Cirebon|Sleman|Bantul|DKI\s+Jakarta|Jawa\s+(?:Barat|Tengah|Timur))\b/i;
  for (const line of headerLines) {
    if (!cityRe.test(line)) continue;
    const parts = line.split(/[|•·]/).map((p) => p.trim()).filter(Boolean);
    const cityPart = parts.find((p) => cityRe.test(p) && !/@|http|\d{5,}/.test(p));
    if (cityPart && cityPart.length <= 100) {
      location = cityPart;
      break;
    }
    const m = headerBlock.match(cityRe);
    if (m) {
      location = m[0];
      break;
    }
  }

  return {
    fullName: fullName.slice(0, 120),
    headline: headline.slice(0, 140),
    email,
    phone,
    location: location.slice(0, 120),
    links,
  };
}

function extractSummaryFromRaw(rawText: string): string {
  const lines = rawText.split(/\r?\n/).map((l) => l.trim());
  for (let i = 0; i < lines.length; i++) {
    const clean = lines[i].replace(/^#+\s*/, "").trim();
    if (!SUMMARY_HEADING_RE.test(clean)) continue;
    const collected: string[] = [];
    for (let j = i + 1; j < lines.length && collected.length < 8; j++) {
      const next = lines[j].replace(/^#+\s*/, "").trim();
      if (!next) {
        if (collected.length > 0) break;
        continue;
      }
      if (SECTION_HEADING_RE.test(next) || /^---+$/.test(next)) break;
      collected.push(next);
    }
    const joined = collected.join(" ").trim();
    if (joined.length >= 20) return joined.slice(0, 1400);
  }
  return "";
}

function parseEntry(item: EvidenceItem, id: string, includeDescription: boolean): CvEntry {
  const raw = item.value.trim();
  let title = raw;
  let organization = "";
  let period = "";
  let description = "";

  // 1. Split description after colon if present (e.g. "Role | Org: bullet details...")
  const colonIdx = raw.indexOf(":");
  let head = raw;
  if (colonIdx > 3 && colonIdx < 160 && !/^https?:/i.test(raw.slice(0, colonIdx + 1))) {
    head = raw.slice(0, colonIdx).trim();
    description = raw.slice(colonIdx + 1).trim();
  } else if (includeDescription && raw.length > 120) {
    description = raw;
  }

  // 2. Extract period (date range or year) from head or evidence
  const periodMatch = head.match(DATE_RANGE_RE) ?? item.evidence?.match(DATE_RANGE_RE);
  if (periodMatch) {
    period = periodMatch[0].trim().slice(0, 60);
    head = head.replace(periodMatch[0], "").replace(/\(\s*\)/g, "").replace(/[|•·\-–—]+\s*$/g, "").trim();
  } else {
    const yr = head.match(SINGLE_YEAR_RE);
    if (yr) {
      period = yr[0];
    }
  }

  // 3. Split title & organization by " | " or " - " / " — "
  const pipeParts = head.split(/\s*\|\s*/).map((p) => p.trim()).filter(Boolean);
  if (pipeParts.length >= 2) {
    title = pipeParts[0];
    organization = pipeParts.slice(1).join(" - ");
  } else {
    const dashParts = head.split(/\s+[–—-]\s+/).map((p) => p.trim()).filter(Boolean);
    if (dashParts.length >= 2) {
      title = dashParts[0];
      organization = dashParts.slice(1).join(" - ");
    } else {
      title = head;
    }
  }

  return {
    id,
    title: title.slice(0, 160),
    organization: organization.slice(0, 160),
    period: period.slice(0, 60),
    description: (includeDescription ? description : description.slice(0, 400)).slice(0, 1200),
  };
}

/**
 * Builds a pre-filled CvContent draft from an uploaded Career Analysis so users
 * with ATS score < 90 do not have to re-type name, contact, summary, or entries
 * that already exist in their uploaded CV.
 */
export function prefillCvFromAnalysis(input: AnalysisPrefillInput): CvContent {
  const base = emptyCvContent();
  const rawText = input.rawText ?? "";
  const contact = extractContactFromRaw(rawText, input.fallbackUser);
  if (!contact.headline && input.topRole) {
    contact.headline = input.topRole.slice(0, 140);
  }

  const summary = extractSummaryFromRaw(rawText) || (input.insightSummary ?? "").trim().slice(0, 1400);
  const profile = input.profile ?? {};

  const skills = Array.from(
    new Set((profile.skills ?? []).map((item) => item.value.trim()).filter(Boolean)),
  ).slice(0, 60);

  return {
    ...base,
    contact,
    summary,
    education: (profile.education ?? []).slice(0, 12).map((item, i) => parseEntry(item, `edu-${i}`, false)),
    experience: (profile.experience ?? []).slice(0, 15).map((item, i) => parseEntry(item, `exp-${i}`, true)),
    projects: (profile.projects ?? []).slice(0, 15).map((item, i) => parseEntry(item, `prj-${i}`, true)),
    certifications: (profile.certifications ?? []).slice(0, 20).map((item, i) => parseEntry(item, `crt-${i}`, false)),
    skills,
    sectionOrder: ["summary", "experience", "education", "skills", "certifications", "projects", "organizations"],
  };
}
