import { strict as assert } from "node:assert";
import { test } from "node:test";
import { evaluateCvAts } from "../src/lib/career/ats";

test("complete ATS-structured CV scores high and marks core segments good", () => {
  const audit = evaluateCvAts({
    education: [{ value: "S1 Informatika - Universitas Diponegoro (2022 - 2026)", evidence: "S1 Informatika" }],
    experience: [
      {
        value: "Data Analyst Intern - PT Contoh: Mengolah 12 tabel penjualan bulanan dengan SQL dan Python",
        evidence: "Mengolah 12 tabel penjualan",
      },
    ],
    projects: [
      {
        value: "Dashboard Analitik Akademik: Membangun 5 fitur visualisasi interaktif memakai Tableau dan PostgreSQL",
        evidence: "Membangun 5 fitur visualisasi",
      },
    ],
    skills: [
      { value: "SQL", evidence: "SQL" },
      { value: "Python", evidence: "Python" },
      { value: "Tableau", evidence: "Tableau" },
      { value: "PostgreSQL", evidence: "PostgreSQL" },
      { value: "Excel", evidence: "Excel" },
    ],
    certifications: [{ value: "Google Data Analytics Certificate", evidence: "Google Data Analytics" }],
  });

  assert.equal(audit.score, 100);
  assert.equal(audit.level, "Sangat Baik");
  assert.ok(audit.checks.every((check) => check.status === "good"));
});

test("sparse CV flags missing ATS segments and gives keyword guidance", () => {
  const audit = evaluateCvAts({
    education: [],
    experience: [],
    projects: [],
    skills: [{ value: "Excel", evidence: "Excel" }],
    certifications: [],
  });

  assert.ok(audit.score < 55);
  assert.equal(audit.level, "Perlu Dirapikan");
  assert.equal(audit.checks.find((c) => c.key === "education")?.status, "missing");
  assert.equal(audit.checks.find((c) => c.key === "skills")?.status, "improve");
  assert.ok(audit.layoutTips.some((tip) => tip.includes("hard skills")));
});
