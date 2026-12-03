import Link from "next/link";
import { Logo } from "@/components/shared/Logo";

const points = [
  "Analisis CV berbasis katalog posisi junior & standar ATS",
  "Roadmap belajar mingguan sesuai target dan kapasitasmu",
  "CV ATS satu kolom siap unduh dalam format PDF",
];

// Split-screen auth layout: a solid purple brand panel on wide screens, the
// form on the right with logo 3.png displayed prominently.
export function AuthLayout({ children }: { children: React.ReactNode }) {
  return (
    <main className="grid min-h-screen bg-background lg:grid-cols-2">
      <aside className="relative hidden overflow-hidden bg-primary p-12 text-white lg:flex lg:flex-col">
        <div aria-hidden="true" className="pointer-events-none absolute -right-24 -top-24 h-80 w-80 rounded-full bg-white/10" />
        <div aria-hidden="true" className="pointer-events-none absolute -bottom-32 -left-20 h-96 w-96 rounded-full bg-deep/40" />

        <Link href="/" aria-label="Kembali ke beranda FOLIO" className="relative inline-block self-start">
          <Logo variant="light" size="lg" />
        </Link>

        <div className="relative my-auto max-w-md">
          <p className="text-sm font-bold text-white">Platform Pengembangan Karier AI</p>
          <h2 className="mt-3 text-4xl font-extrabold leading-tight tracking-tight">
            Satu alur untuk memahami, merencanakan, dan menampilkan kariermu.
          </h2>
          <p className="mt-3 text-sm leading-6 text-white">
            Dirancang khusus untuk mahasiswa dan fresh graduate dengan pencocokan katalog yang objektif dan transparan.
          </p>
          <ul className="mt-8 space-y-3.5">
            {points.map((point) => (
              <li key={point} className="flex items-center gap-3 rounded-2xl bg-white/10 px-4 py-3 text-sm font-medium text-white">
                <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-white text-deep">
                  <svg viewBox="0 0 20 20" className="h-3.5 w-3.5" fill="none" stroke="currentColor" strokeWidth="3" aria-hidden="true">
                    <path d="M4 10.5l4 4 8-8" strokeLinecap="round" strokeLinejoin="round" />
                  </svg>
                </span>
                {point}
              </li>
            ))}
          </ul>
        </div>

        <p className="relative text-xs text-white">© 2026 FOLIO: AI-Powered Career Development Platform</p>
      </aside>

      <div className="flex items-center justify-center px-5 py-10 sm:px-8">
        <div className="w-full max-w-md">
          <div className="mb-6 flex justify-center">
            <Link href="/" aria-label="Kembali ke beranda FOLIO">
              <Logo size="lg" />
            </Link>
          </div>
          {children}
          <p className="mt-6 text-center text-xs text-secondary">
            <Link href="/" className="font-semibold transition-colors hover:text-deep">
              ← Kembali ke beranda
            </Link>
          </p>
        </div>
      </div>
    </main>
  );
}
