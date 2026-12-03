type Props = {
  variant?: "workspace" | "compact";
};

/** Shared loading skeleton for dashboard routes and client-fetched workspaces. */
export function DashboardLoadingSkeleton({ variant = "workspace" }: Props) {
  if (variant === "compact") {
    return (
      <section className="mx-auto max-w-3xl space-y-6 p-5 md:p-10" aria-busy="true" aria-live="polite">
        <div className="space-y-3 border-b border-border pb-6">
          <div className="h-6 w-28 animate-pulse rounded-lg bg-border/60" />
          <div className="h-9 w-64 animate-pulse rounded-xl bg-border/60" />
        </div>
        <div className="h-44 animate-pulse rounded-2xl border border-border bg-white" />
        <div className="h-40 animate-pulse rounded-2xl border border-border bg-white" />
      </section>
    );
  }

  return (
    <section className="mx-auto max-w-6xl space-y-8 p-5 md:p-10" aria-busy="true" aria-live="polite">
      <div className="space-y-3 border-b border-border pb-6">
        <div className="h-6 w-32 animate-pulse rounded-lg bg-border/60" />
        <div className="h-9 w-72 animate-pulse rounded-xl bg-border/60" />
        <div className="h-4 w-96 max-w-full animate-pulse rounded-lg bg-border/50" />
      </div>
      <div className="grid gap-8 lg:grid-cols-[minmax(0,1fr)_300px]">
        <div className="space-y-6">
          <div className="h-56 animate-pulse rounded-2xl border border-border bg-white" />
          <div className="h-44 animate-pulse rounded-2xl border border-border bg-white" />
        </div>
        <div className="space-y-5">
          <div className="h-56 animate-pulse rounded-2xl border border-border bg-white" />
        </div>
      </div>
    </section>
  );
}
