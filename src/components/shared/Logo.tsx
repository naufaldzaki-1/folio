// Uses `/logo/3.png?v=2` on light surfaces and `/logo/3-sidebar.png?v=3` (white
// Folio text + 3D icon, no rounded box) on solid-purple surfaces.
export function Logo({
  variant = "dark",
  size = "md",
}: {
  variant?: "dark" | "light";
  size?: "sm" | "md" | "lg" | "sidebar";
}) {
  if (size === "sidebar") {
    return (
      <div className="flex w-full items-center justify-center">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src="/logo/3.png?v=2"
          alt="FOLIO: AI CV Builder"
          width={741}
          height={183}
          className="h-auto w-full max-w-[125px] select-none object-contain"
        />
      </div>
    );
  }

  const sizeClass =
    size === "lg"
      ? "h-16 sm:h-20 w-auto"
      : size === "sm"
        ? "h-11 w-auto"
        : "h-12 sm:h-14 w-auto";

  const src = variant === "light" ? "/logo/3-sidebar.png?v=3" : "/logo/3.png?v=2";

  return (
    <div className="inline-flex items-center">
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src={src}
        alt="FOLIO: AI CV Builder"
        width={841}
        height={383}
        className={`${sizeClass} select-none object-contain`}
      />
    </div>
  );
}
