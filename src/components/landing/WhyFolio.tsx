const reasons = [
  {
    title: "Rekomendasi khusus posisi junior",
    body: "Katalog awal berisi posisi junior, bukan daftar pekerjaan tanpa batas. Kamu tidak akan ditawari peran senior yang syaratnya jauh di atas profilmu.",
    icon: "target",
  },
  {
    title: "Skor yang bisa dilacak",
    body: "Persentase kecocokan dihitung dari bobot skill di katalog dan bukti yang ditemukan di CV. Penjelasannya bisa kamu periksa sendiri, bukan teks bebas dari AI.",
    icon: "chart",
  },
  {
    title: "Datamu milikmu",
    body: "CV tersimpan di storage privat dan hanya bisa diakses lewat akunmu. Kamu bisa menghapus akun beserta seluruh datanya kapan saja.",
    icon: "lock",
  },
];

function ReasonIcon({ kind }: { kind: string }) {
  const shared = {
    viewBox: "0 0 24 24",
    className: "h-5 w-5 text-white",
    fill: "none",
    stroke: "currentColor",
    strokeWidth: 2,
    strokeLinecap: "round" as const,
    strokeLinejoin: "round" as const,
    "aria-hidden": true,
  };
  if (kind === "target") {
    return (
      <svg {...shared}>
        <circle cx="12" cy="12" r="8" />
        <circle cx="12" cy="12" r="3" />
      </svg>
    );
  }
  if (kind === "chart") {
    return (
      <svg {...shared}>
        <path d="M4 19h16M7 15v-4M12 15V7M17 15v-6" />
      </svg>
    );
  }
  return (
    <svg {...shared}>
      <rect x="5" y="11" width="14" height="10" rx="2" />
      <path d="M8 11V7a4 4 0 018 0v4" />
    </svg>
  );
}

export function WhyFolio() {
  return (
    <section id="tentang-kami" className="scroll-mt-24 border-t border-border bg-background">
      <div className="mx-auto max-w-6xl px-5 py-16 sm:px-6 sm:py-20">
        <div className="max-w-2xl">
          <p className="text-xs font-bold uppercase tracking-widest text-primary">Tentang Kami</p>
          <h2 className="mt-2 text-3xl font-extrabold leading-tight tracking-tight text-text sm:text-4xl">
            Dibuat untuk mahasiswa dan fresh graduate
          </h2>
        </div>

        <div className="mt-10 grid gap-6 md:grid-cols-3">
          {reasons.map((reason) => (
            <article
              key={reason.title}
              className="rounded-2xl border border-border bg-white p-6 shadow-sm transition-all duration-200 hover:-translate-y-1 hover:border-primary"
            >
              <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-primary">
                <ReasonIcon kind={reason.icon} />
              </span>
              <h3 className="mt-5 text-lg font-bold tracking-tight text-text">{reason.title}</h3>
              <p className="mt-2 text-sm leading-7 text-secondary">{reason.body}</p>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
