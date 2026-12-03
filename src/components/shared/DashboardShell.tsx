"use client";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { Logo } from "@/components/shared/Logo";
import { ProcessingOverlay } from "@/components/shared/ProcessingOverlay";
import { folioSwal } from "@/lib/swal";

type NavItem = {
  href: string;
  label: string;
  icon: "dashboard" | "analysis" | "roadmap" | "cv";
};

const mainMenu: NavItem[] = [
  { href: "/dashboard", label: "Dashboard", icon: "dashboard" },
  { href: "/dashboard/analysis", label: "Career Analysis", icon: "analysis" },
  { href: "/dashboard/roadmap", label: "Career Roadmap", icon: "roadmap" },
  { href: "/dashboard/cv-builder", label: "CV Builder", icon: "cv" },
];

function pageMeta(pathname: string): { title: string; section: string } {
  if (pathname.startsWith("/dashboard/analysis")) return { title: "AI Career Analysis", section: "Fitur Utama" };
  if (pathname.startsWith("/dashboard/roadmap")) return { title: "AI Career Roadmap", section: "Fitur Utama" };
  if (pathname.startsWith("/dashboard/cv-builder")) return { title: "AI CV Builder", section: "Fitur Utama" };
  if (pathname.startsWith("/dashboard/settings")) return { title: "Akun & Privasi", section: "Pengaturan" };
  return { title: "Dashboard Utama", section: "Workspace" };
}

function NavIcon({ name, active }: { name: NavItem["icon"]; active: boolean }) {
  const cls = `h-5 w-5 shrink-0 transition-colors ${active ? "text-deep" : "text-white"}`;
  const props = {
    viewBox: "0 0 24 24",
    fill: "none",
    stroke: "currentColor",
    strokeWidth: 1.9,
    strokeLinecap: "round" as const,
    strokeLinejoin: "round" as const,
    className: cls,
    "aria-hidden": true,
  };

  if (name === "dashboard") {
    return (
      <svg {...props}>
        <rect x="3" y="3" width="7" height="7" rx="1.5" />
        <rect x="14" y="3" width="7" height="7" rx="1.5" />
        <rect x="3" y="14" width="7" height="7" rx="1.5" />
        <rect x="14" y="14" width="7" height="7" rx="1.5" />
      </svg>
    );
  }
  if (name === "analysis") {
    return (
      <svg {...props}>
        <circle cx="11" cy="11" r="6.5" />
        <path d="M16 16l4.5 4.5" />
        <path d="M11 8v6M8 11h6" />
      </svg>
    );
  }
  if (name === "roadmap") {
    return (
      <svg {...props}>
        <circle cx="6" cy="18" r="2.5" />
        <circle cx="18" cy="6" r="2.5" />
        <path d="M8.5 18H13a3 3 0 003-3V8.5" />
      </svg>
    );
  }
  return (
    <svg {...props}>
      <path d="M7 3h7l5 5v13H7a2 2 0 01-2-2V5a2 2 0 012-2z" />
      <path d="M14 3v5h5" />
      <path d="M9 13h6M9 17h4" />
    </svg>
  );
}

export function DashboardShell({ name, children }: { name: string; children: React.ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [loggingOut, setLoggingOut] = useState(false);

  useEffect(() => {
    if (!mobileOpen) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") setMobileOpen(false);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [mobileOpen]);

  function isActive(href: string) {
    return pathname === href || (pathname.startsWith(`${href}/`) && href !== "/dashboard");
  }

  async function logout() {
    const confirmed = await folioSwal.confirm({
      title: "Keluar dari FOLIO?",
      text: "Sesi kamu pada perangkat ini akan diakhiri.",
      confirmText: "Ya, keluar",
      cancelText: "Batal",
    });
    if (!confirmed) return;
    setMobileOpen(false);
    setLoggingOut(true);
    await fetch("/api/auth/logout", { method: "POST" });
    void folioSwal.toast("info", "Kamu telah keluar dari akun.");
    router.push("/");
    router.refresh();
  }

  const currentMeta = pageMeta(pathname);

  function renderNavLink(item: NavItem) {
    const active = isActive(item.href);
    return (
      <Link
        key={item.href}
        href={item.href}
        onClick={() => setMobileOpen(false)}
        className={`group relative flex items-center gap-3.5 py-3.5 pl-6 pr-6 text-sm transition-colors ${
          active
            ? "rounded-l-full bg-background font-bold text-deep"
            : "font-medium text-white hover:bg-deep/35"
        }`}
      >
        {active && (
          <>
            <span
              aria-hidden="true"
              className="folio-nav-notch-top pointer-events-none absolute -top-5 right-0 h-5 w-5"
            />
            <span
              aria-hidden="true"
              className="folio-nav-notch-bottom pointer-events-none absolute -bottom-5 right-0 h-5 w-5"
            />
          </>
        )}
        <NavIcon name={item.icon} active={active} />
        <span className="truncate">{item.label}</span>
      </Link>
    );
  }

  const navContent = (
    <div className="flex flex-1 flex-col rounded-tr-[32px] bg-primary pt-9 text-white">
      <nav aria-label="Menu utama dashboard" className="space-y-2 pl-4">
        {mainMenu.map(renderNavLink)}
      </nav>

      <div className="mt-auto px-6 pb-6 pt-6">
        <button
          type="button"
          onClick={logout}
          className="flex w-full items-center gap-3 py-2.5 text-left text-sm font-medium text-white transition-colors hover:underline"
        >
          <svg
            viewBox="0 0 24 24"
            className="h-5 w-5 shrink-0"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.9"
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden="true"
          >
            <path d="M9 21H5a2 2 0 01-2-2V5a2 2 0 012-2h4" />
            <polyline points="16 17 21 12 16 7" />
            <line x1="21" y1="12" x2="9" y2="12" />
          </svg>
          <span>Keluar</span>
        </button>
      </div>
    </div>
  );

  return (
    <div className="flex min-h-screen bg-background">
      <ProcessingOverlay
        open={loggingOut}
        title="Sedang keluar..."
        subtitle="Mengakhiri sesi akunmu dengan aman."
      />

      {/* Desktop Sidebar — white top logo cap + rounded-tr purple menu panel */}
      <aside className="sticky top-0 hidden h-screen w-64 shrink-0 flex-col bg-background md:flex">
        <div className="flex shrink-0 items-center justify-center bg-background px-3 py-4">
          <Logo size="sidebar" />
        </div>
        {navContent}
      </aside>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 flex md:hidden">
          <div
            className="fixed inset-0 bg-text/45"
            onClick={() => setMobileOpen(false)}
            aria-hidden="true"
          />
          <aside className="relative z-10 flex h-full w-64 max-w-[85vw] flex-col bg-background shadow-xl">
            <div className="flex shrink-0 items-center justify-between gap-2 bg-background px-5 py-6">
              <div className="min-w-0 flex-1">
                <Logo size="sidebar" />
              </div>
              <button
                type="button"
                aria-label="Tutup menu"
                onClick={() => setMobileOpen(false)}
                className="flex h-11 w-11 items-center justify-center text-secondary hover:text-text"
              >
                <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="2">
                  <path d="M18 6L6 18M6 6l12 12" strokeLinecap="round" />
                </svg>
              </button>
            </div>
            {navContent}
          </aside>
        </div>
      )}

      <div className="flex min-w-0 flex-1 flex-col">
        <header className="sticky top-0 z-30 flex items-center justify-between gap-4 border-b border-border bg-white px-5 py-3.5 md:px-10">
          <div className="flex items-center gap-3">
            <button
              type="button"
              aria-label="Buka menu navigasi"
              onClick={() => setMobileOpen(true)}
              className="flex h-11 w-11 items-center justify-center rounded-xl border border-border bg-white text-text hover:border-primary hover:text-deep md:hidden"
            >
              <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="2">
                <path d="M4 7h16M4 12h16M4 17h16" strokeLinecap="round" />
              </svg>
            </button>
            <div>
              <div className="flex items-center gap-2 text-xs font-medium text-secondary">
                <span>{currentMeta.section}</span>
                <span aria-hidden="true">·</span>
                <span className="font-semibold text-deep">{currentMeta.title}</span>
              </div>
              <p className="text-sm font-bold tracking-tight text-text">
                Halo, {name}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2.5">
            <Link
              href="/dashboard/settings"
              title="Pengaturan Akun & Privasi"
              className="flex min-h-[44px] items-center gap-2.5 rounded-xl border border-border bg-background py-1.5 pl-1.5 pr-3.5 transition-colors hover:border-primary/40 hover:bg-white"
            >
              <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-primary text-xs font-extrabold text-white">
                {name.charAt(0).toUpperCase()}
              </span>
              <span className="hidden text-xs font-semibold text-text sm:inline">{name.split(" ")[0]}</span>
            </Link>
          </div>
        </header>

        <main className="min-w-0 flex-1">{children}</main>
      </div>
    </div>
  );
}
