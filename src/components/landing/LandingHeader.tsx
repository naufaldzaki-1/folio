"use client";
import Link from "next/link";
import { useEffect, useState } from "react";
import { Logo } from "@/components/shared/Logo";

const links = [
  { href: "#fitur", label: "Fitur" },
  { href: "#analisis-ai", label: "Analisis AI" },
  { href: "#rekomendasi", label: "Rekomendasi" },
  { href: "#template", label: "Template" },
  { href: "#testimoni", label: "Testimoni" },
  { href: "#tentang-kami", label: "Tentang Kami" },
];

export function LandingHeader() {
  const [menuOpen, setMenuOpen] = useState(false);

  useEffect(() => {
    if (!menuOpen) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") setMenuOpen(false);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [menuOpen]);

  return (
    <header className="sticky top-0 z-50 border-b border-border bg-white/95 backdrop-blur">
      <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-5 py-3.5 sm:px-6">
        <Link href="/" aria-label="FOLIO, beranda" className="shrink-0">
          <Logo size="sm" />
        </Link>

        <nav aria-label="Navigasi utama" className="hidden items-center gap-6 lg:flex">
          {links.map((link) => (
            <a
              key={link.href}
              href={link.href}
              className="py-2 text-sm font-medium text-secondary transition-colors hover:text-deep"
            >
              {link.label}
            </a>
          ))}
        </nav>

        <div className="flex shrink-0 items-center gap-2.5">
          <Link
            href="/login"
            className="hidden min-h-[44px] items-center rounded-full bg-primary px-5 py-2.5 text-sm font-semibold text-white shadow-sm transition-colors hover:bg-deep sm:inline-flex"
          >
            Masuk / Daftar
          </Link>

          <button
            type="button"
            aria-label={menuOpen ? "Tutup menu navigasi" : "Buka menu navigasi"}
            aria-expanded={menuOpen}
            onClick={() => setMenuOpen((prev) => !prev)}
            className="inline-flex h-11 w-11 items-center justify-center rounded-full border border-border bg-white text-text transition-colors hover:border-primary hover:text-deep lg:hidden"
          >
            <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
              {menuOpen ? (
                <path d="M18 6L6 18M6 6l12 12" strokeLinecap="round" />
              ) : (
                <path d="M4 7h16M4 12h16M4 17h16" strokeLinecap="round" />
              )}
            </svg>
          </button>
        </div>
      </div>

      {menuOpen && (
        <nav
          aria-label="Menu navigasi mobile"
          className="border-t border-border bg-white px-5 py-4 lg:hidden"
        >
          <ul className="space-y-1">
            {links.map((link) => (
              <li key={link.href}>
                <a
                  href={link.href}
                  onClick={() => setMenuOpen(false)}
                  className="flex min-h-[44px] items-center rounded-xl px-3 py-2 text-sm font-semibold text-secondary transition-colors hover:bg-background hover:text-deep"
                >
                  {link.label}
                </a>
              </li>
            ))}
          </ul>
          <Link
            href="/login"
            onClick={() => setMenuOpen(false)}
            className="mt-3 flex min-h-[44px] w-full items-center justify-center rounded-full bg-primary px-5 py-2.5 text-sm font-semibold text-white shadow-sm transition-colors hover:bg-deep"
          >
            Masuk / Daftar
          </Link>
        </nav>
      )}
    </header>
  );
}
