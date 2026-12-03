// Pure CV types and constants shared with client components so the browser
// never needs to download or compile Zod just to render forms and previews.

export const cvSectionKeys = [
  "summary",
  "education",
  "experience",
  "projects",
  "skills",
  "certifications",
  "organizations",
] as const;

export type CvSectionKey = (typeof cvSectionKeys)[number];

export const cvSectionLabels: Record<CvSectionKey, string> = {
  summary: "Ringkasan profesional",
  education: "Pendidikan",
  experience: "Pengalaman kerja / magang",
  projects: "Proyek dan portofolio",
  skills: "Keterampilan",
  certifications: "Sertifikasi dan pelatihan",
  organizations: "Organisasi dan pengalaman tambahan",
};

export type CvEntry = {
  id: string;
  title: string;
  organization: string;
  location?: string;
  period: string;
  description: string;
};

export type CvContact = {
  fullName: string;
  headline: string;
  email: string;
  phone: string;
  location: string;
  links: string[];
};

export type CvContent = {
  contact: CvContact;
  summary: string;
  education: CvEntry[];
  experience: CvEntry[];
  projects: CvEntry[];
  skills: string[];
  certifications: CvEntry[];
  organizations: CvEntry[];
  sectionOrder: CvSectionKey[];
};

export function emptyCvContent(fullName = ""): CvContent {
  return {
    contact: { fullName, headline: "", email: "", phone: "", location: "", links: [] },
    summary: "",
    education: [],
    experience: [],
    projects: [],
    certifications: [],
    organizations: [],
    skills: [],
    sectionOrder: ["summary", "education", "experience", "projects", "skills", "certifications", "organizations"],
  };
}

const validSections = new Set<string>(cvSectionKeys);

// Lightweight client-side shape check for loaded drafts; full validation still
// runs via Zod on every PATCH/POST API request on the server.
export function parseDraftCvContent(raw: unknown): CvContent | null {
  if (!raw || typeof raw !== "object") return null;
  const v = raw as Record<string, unknown>;
  if (!v.contact || typeof v.contact !== "object") return null;
  const c = v.contact as Record<string, unknown>;
  if (typeof c.fullName !== "string" || c.fullName.trim().length < 2) return null;
  if (!Array.isArray(v.sectionOrder) || v.sectionOrder.length === 0) return null;
  if (!v.sectionOrder.every((k) => typeof k === "string" && validSections.has(k))) return null;
  if (
    !Array.isArray(v.education) ||
    !Array.isArray(v.experience) ||
    !Array.isArray(v.projects) ||
    !Array.isArray(v.skills) ||
    !Array.isArray(v.certifications) ||
    !Array.isArray(v.organizations)
  ) {
    return null;
  }
  return v as unknown as CvContent;
}
