import Link from "next/link";
import { Logo } from "@/components/shared/Logo";

export function Closing() {
  return (
    <>
      <section className="border-t border-border bg-white">
        <div className="mx-auto max-w-6xl px-5 py-16 sm:px-6 sm:py-20">
          <div className="rounded-[32px] bg-primary px-6 py-12 text-center text-white shadow-lg sm:px-12 sm:py-16">
            <p className="text-xs font-bold uppercase tracking-widest text-white">Mulai Gratis</p>
            <h2 className="mx-auto mt-2.5 max-w-2xl text-3xl font-extrabold leading-tight tracking-tight sm:text-4xl">
              Siap mulai perjalanan kariermu?
            </h2>
            <p className="mx-auto mt-4 max-w-xl text-base leading-7 text-white">
              Mulai dari satu CV. Analisis, roadmap, dan CV ATS-nya menyusul dalam satu alur.
            </p>
            <div className="mt-8 flex flex-col items-center justify-center gap-3 sm:flex-row">
              <Link
                href="/register"
                className="inline-flex min-h-[48px] w-full items-center justify-center gap-1.5 rounded-full bg-white px-8 py-3.5 text-sm font-bold text-deep shadow-sm transition-colors hover:bg-[#C4F042] hover:text-text sm:w-auto"
              >
                Mulai Sekarang <span aria-hidden="true">→</span>
              </Link>
              <Link
                href="/login"
                className="inline-flex min-h-[48px] w-full items-center justify-center rounded-full border border-white/40 bg-deep px-8 py-3.5 text-sm font-semibold text-white transition-colors hover:bg-text sm:w-auto"
              >
                Sudah Punya Akun
              </Link>
            </div>
          </div>
        </div>
      </section>

      <footer className="border-t border-border bg-background">
        <div className="mx-auto flex max-w-6xl flex-col gap-6 px-5 py-10 sm:px-6 md:flex-row md:items-center md:justify-between">
          <div className="space-y-1.5">
            <Logo />
            <p className="text-sm text-secondary">FOLIO: AI CV Builder &amp; Career Match</p>
          </div>

          <div className="flex flex-wrap items-center gap-x-6 gap-y-2 text-sm">
            <Link href="/login" className="py-2 font-medium text-secondary transition-colors hover:text-deep">Masuk</Link>
            <Link href="/register" className="py-2 font-medium text-secondary transition-colors hover:text-deep">Daftar</Link>
            <span className="text-secondary">© 2026 FOLIO</span>
          </div>
        </div>
      </footer>
    </>
  );
}
