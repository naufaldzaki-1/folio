"use client";

// Lazy-loaded SweetAlert2 wrapper themed to FOLIO's solid-purple palette.
// Dynamic import keeps SweetAlert2 out of the initial page compile & first paint.
async function getSwal() {
  const mod = await import("sweetalert2");
  return mod.default;
}

const baseClasses = {
  popup: "folio-swal-popup",
  title: "folio-swal-title",
  htmlContainer: "folio-swal-html",
  actions: "folio-swal-actions",
  confirmButton: "folio-swal-confirm",
  cancelButton: "folio-swal-cancel",
};

export const folioSwal = {
  async success(title: string, text?: string) {
    const Swal = await getSwal();
    return Swal.fire({
      icon: "success",
      iconColor: "#6D28D9",
      title,
      text,
      confirmButtonText: "Mengerti",
      buttonsStyling: false,
      customClass: baseClasses,
    });
  },

  async error(title: string, text?: string) {
    const Swal = await getSwal();
    return Swal.fire({
      icon: "error",
      title,
      text,
      confirmButtonText: "Tutup",
      buttonsStyling: false,
      customClass: baseClasses,
    });
  },

  async warning(title: string, text?: string) {
    const Swal = await getSwal();
    return Swal.fire({
      icon: "warning",
      iconColor: "#D97706",
      title,
      text,
      confirmButtonText: "Mengerti",
      buttonsStyling: false,
      customClass: baseClasses,
    });
  },

  async toast(icon: "success" | "error" | "info" | "warning", title: string) {
    const Swal = await getSwal();
    return Swal.fire({
      toast: true,
      position: "top-end",
      icon,
      iconColor: icon === "success" || icon === "info" ? "#8B5CF6" : undefined,
      title,
      showConfirmButton: false,
      timer: 3200,
      timerProgressBar: true,
      buttonsStyling: false,
      customClass: {
        popup: "folio-swal-toast",
        title: "folio-swal-title",
      },
    });
  },

  async confirm({
    title,
    text,
    confirmText = "Ya, lanjutkan",
    cancelText = "Batal",
    danger = false,
  }: {
    title: string;
    text: string;
    confirmText?: string;
    cancelText?: string;
    danger?: boolean;
  }): Promise<boolean> {
    const Swal = await getSwal();
    const result = await Swal.fire({
      icon: danger ? "warning" : "question",
      iconColor: danger ? "#DC2626" : "#8B5CF6",
      title,
      text,
      showCancelButton: true,
      confirmButtonText: confirmText,
      cancelButtonText: cancelText,
      reverseButtons: true,
      buttonsStyling: false,
      customClass: {
        ...baseClasses,
        confirmButton: danger ? "folio-swal-danger" : "folio-swal-confirm",
      },
    });
    return Boolean(result.isConfirmed);
  },

  async chooseExportLanguage(): Promise<"id" | "en" | null> {
    const Swal = await getSwal();
    const result = await Swal.fire({
      icon: "question",
      iconColor: "#8B5CF6",
      title: "Pilih Bahasa Ekspor PDF",
      text: "Pilih bahasa yang diinginkan untuk dokumen PDF CV ATS kamu.",
      showDenyButton: true,
      showCancelButton: true,
      confirmButtonText: "Bahasa Indonesia",
      denyButtonText: "Bahasa Inggris",
      cancelButtonText: "Batal",
      buttonsStyling: false,
      customClass: {
        ...baseClasses,
        denyButton: "folio-swal-confirm",
      },
    });
    if (result.isConfirmed) return "id";
    if (result.isDenied) return "en";
    return null;
  },

  async unverifiedAccount(text: string, onVerify: () => void) {
    const Swal = await getSwal();
    const result = await Swal.fire({
      icon: "warning",
      iconColor: "#8B5CF6",
      title: "Email Belum Diverifikasi",
      text,
      showCancelButton: true,
      confirmButtonText: "Verifikasi Kode OTP Sekarang →",
      cancelButtonText: "Tutup",
      reverseButtons: true,
      buttonsStyling: false,
      customClass: baseClasses,
    });
    if (result.isConfirmed) onVerify();
  },
};
