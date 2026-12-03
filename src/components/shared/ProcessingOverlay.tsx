"use client";

// Lightweight overlay: avoids full-viewport backdrop-filter blur so the browser
// never repaints blurred layers on every spinner frame.
export function ProcessingOverlay({
  open,
  title = "Sedang memproses...",
  subtitle = "Mohon tunggu sebentar, sistem sedang memproses permintaanmu.",
}: {
  open: boolean;
  title?: string;
  subtitle?: string;
}) {
  if (!open) return null;

  return (
    <div
      role="status"
      aria-live="polite"
      aria-busy="true"
      className="fixed inset-0 z-[90] flex items-center justify-center bg-text/45 px-5"
    >
      <div className="w-full max-w-sm overflow-hidden rounded-2xl border border-border bg-white shadow-xl">
        <div className="h-1.5 w-full bg-primary" aria-hidden="true" />
        <div className="p-7 text-center">
          <div className="relative mx-auto flex h-16 w-16 items-center justify-center" aria-hidden="true">
            <span className="absolute inset-0 rounded-full border-4 border-border" />
            <span className="absolute inset-0 animate-spin rounded-full border-4 border-transparent border-t-primary will-change-transform" />
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src="/logo/4.png?v=2"
              alt=""
              width={36}
              height={36}
              className="h-9 w-9 select-none object-contain"
            />
          </div>

          <h3 className="mt-4 text-lg font-extrabold tracking-tight text-text">{title}</h3>
          <p className="mt-1.5 text-sm leading-6 text-secondary">{subtitle}</p>

          <div className="mt-5 h-1.5 w-full overflow-hidden rounded-full bg-border" aria-hidden="true">
            <div className="folio-progress-bar h-full w-2/5 rounded-full bg-primary will-change-transform" />
          </div>

          <p className="mt-3 text-[11px] font-medium text-secondary">
            Jangan tutup halaman ini selama proses berlangsung.
          </p>
        </div>
      </div>
    </div>
  );
}
