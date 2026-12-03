import type { Profile } from "./schema";

export type AtsCheckStatus = "good" | "improve" | "missing";

export type AtsCheckItem = {
  key: string;
  label: string;
  status: AtsCheckStatus;
  detail: string;
};

export type AtsAuditResult = {
  score: number;
  level: "Sangat Baik" | "Cukup Baik" | "Perlu Dirapikan";
  checks: AtsCheckItem[];
  layoutTips: string[];
};

const HAS_METRIC = /\b\d+(?:[.,]\d+)?\s*(?:%|persen|orang|tim|proyek|fitur|bulan|tahun|minggu|pengguna|user|data|tabel|halaman|klien)\b/i;

// Deterministic audit of CV structure & content density against standard ATS
// parsing and readability rules, computed strictly from extracted CV segments.
export function evaluateCvAts(profile: Profile): AtsAuditResult {
  const checks: AtsCheckItem[] = [];
  let score = 0;

  // 1. Pendidikan (20 pts)
  if (profile.education.length > 0) {
    score += 20;
    checks.push({
      key: "education",
      label: "Segmen Pendidikan",
      status: "good",
      detail: `${profile.education.length} riwayat pendidikan terbaca jelas oleh parser ATS.`,
    });
  } else {
    checks.push({
      key: "education",
      label: "Segmen Pendidikan",
      status: "missing",
      detail: "Segmen Pendidikan belum terdeteksi. Gunakan subjudul standar seperti 'Pendidikan' atau 'Education'.",
    });
  }

  // 2. Pengalaman Kerja / Magang / Organisasi (25 pts)
  if (profile.experience.length > 0) {
    const detailed = profile.experience.filter((item) => item.value.trim().length >= 45).length;
    if (detailed > 0) {
      score += 25;
      checks.push({
        key: "experience",
        label: "Segmen Pengalaman",
        status: "good",
        detail: `${profile.experience.length} entri pengalaman terdeteksi beserta rincian tugas.`,
      });
    } else {
      score += 14;
      checks.push({
        key: "experience",
        label: "Segmen Pengalaman",
        status: "improve",
        detail: `${profile.experience.length} pengalaman terdeteksi, namun deskripsi tugas masih sangat singkat. Tambahkan poin tanggung jawab nyata.`,
      });
    }
  } else {
    checks.push({
      key: "experience",
      label: "Segmen Pengalaman",
      status: "missing",
      detail: "Pengalaman kerja/magang belum terdeteksi. Jika belum magang, tonjolkan pengalaman organisasi atau proyek akademik.",
    });
  }

  // 3. Proyek & Portofolio (20 pts)
  if (profile.projects.length > 0) {
    const detailed = profile.projects.filter((item) => item.value.trim().length >= 40).length;
    if (detailed > 0) {
      score += 20;
      checks.push({
        key: "projects",
        label: "Segmen Proyek & Portofolio",
        status: "good",
        detail: `${profile.projects.length} proyek terdeteksi dengan rincian konteks/teknologi.`,
      });
    } else {
      score += 12;
      checks.push({
        key: "projects",
        label: "Segmen Proyek & Portofolio",
        status: "improve",
        detail: `${profile.projects.length} proyek terdeteksi, namun belum memuat rincian peran dan teknologi yang digunakan.`,
      });
    }
  } else {
    checks.push({
      key: "projects",
      label: "Segmen Proyek & Portofolio",
      status: "missing",
      detail: "Segmen Proyek belum terdeteksi. Untuk posisi junior, segmen 'Proyek' membantu ATS mencocokkan teknologi praktis.",
    });
  }

  // 4. Kata Kunci Keterampilan / Hard Skills (25 pts)
  if (profile.skills.length >= 5) {
    score += 25;
    checks.push({
      key: "skills",
      label: "Kata Kunci Keterampilan (ATS Keywords)",
      status: "good",
      detail: `${profile.skills.length} kata kunci skill spesifik terbaca dan siap dicocokkan oleh sistem ATS.`,
    });
  } else if (profile.skills.length > 0) {
    score += 13;
    checks.push({
      key: "skills",
      label: "Kata Kunci Keterampilan (ATS Keywords)",
      status: "improve",
      detail: `Baru ${profile.skills.length} skill spesifik terbaca. Pisahkan daftar tools/teknologi di segmen 'Keterampilan' (hindari grafik bar/persentase).`,
    });
  } else {
    checks.push({
      key: "skills",
      label: "Kata Kunci Keterampilan (ATS Keywords)",
      status: "missing",
      detail: "Daftar skill belum terbaca. Jangan gunakan ikon/grafik batang untuk skill karena tidak terbaca oleh parser ATS.",
    });
  }

  // 5. Bukti Capaian Terukur & Sertifikasi Pendukung (10 pts)
  const combinedWork = [...profile.experience, ...profile.projects].map((x) => x.value).join(" ");
  const hasMetric = HAS_METRIC.test(combinedWork);
  if (hasMetric && profile.certifications.length > 0) {
    score += 10;
    checks.push({
      key: "impact",
      label: "Bukti Terukur & Sertifikasi",
      status: "good",
      detail: `Deskripsi memuat indikator terukur dan didukung ${profile.certifications.length} sertifikasi/pelatihan.`,
    });
  } else if (hasMetric || profile.certifications.length > 0) {
    score += 6;
    checks.push({
      key: "impact",
      label: "Bukti Terukur & Sertifikasi",
      status: "improve",
      detail: hasMetric
        ? "Deskripsi sudah memuat angka/cakupan nyata; sertifikasi relevan dapat ditambahkan bila ada."
        : `${profile.certifications.length} sertifikasi terbaca; perkaya poin pengalaman/proyek dengan hasil konkret (tanpa mengarang angka).`,
    });
  } else {
    checks.push({
      key: "impact",
      label: "Bukti Terukur & Sertifikasi",
      status: "improve",
      detail: "Tambahkan cakupan atau hasil nyata pada poin pengalaman/proyek serta sertifikasi relevan bila dimiliki.",
    });
  }

  const layoutTips: string[] = [
    "Gunakan tata letak 1 kolom (single-column) rata kiri tanpa tabel, text-box mengambang, atau kolom samping agar urutan baca parser ATS tidak teracak.",
    "Pakai judul segmen baku seperti Ringkasan, Pendidikan, Pengalaman Kerja, Proyek, Keterampilan, dan Sertifikasi.",
    "Tulis urutan riwayat secara kronologis terbalik (terbaru di paling atas) dengan format periode konsisten, misalnya 'Feb 2025 - Agu 2025'.",
    "Gunakan font standar ramah ATS seperti Arial (10–11 pt untuk isi, 12–14 pt untuk judul bagian) dan simpan PDF dari teks asli, bukan hasil scan gambar.",
  ];

  if (profile.skills.length < 5) {
    layoutTips.unshift(
      "Tuliskan daftar hard skills & tools sebagai teks biasa yang dipisahkan koma pada segmen Keterampilan (bukan progress bar visual).",
    );
  }
  if (profile.experience.length === 0 && profile.projects.length === 0) {
    layoutTips.unshift(
      "Prioritaskan penambahan segmen Proyek atau Pengalaman dengan 2–4 bullet kalimat aktif (Peran + Tools + Hasil nyata).",
    );
  }

  const level: AtsAuditResult["level"] =
    score >= 80 ? "Sangat Baik" : score >= 55 ? "Cukup Baik" : "Perlu Dirapikan";

  return { score, level, checks, layoutTips };
}
