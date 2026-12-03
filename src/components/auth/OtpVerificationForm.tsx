"use client";
import { FormEvent, useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { AuthLayout } from "@/components/auth/AuthLayout";
import { ProcessingOverlay } from "@/components/shared/ProcessingOverlay";
import { folioSwal } from "@/lib/swal";

export function OtpVerificationForm() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [digits, setDigits] = useState<string[]>(["", "", "", "", "", ""]);
  const [loading, setLoading] = useState(false);
  const [resending, setResending] = useState(false);
  const [cooldown, setCooldown] = useState(60);

  const inputRefs = useRef<(HTMLInputElement | null)[]>([]);

  useEffect(() => {
    if (typeof window !== "undefined") {
      const params = new URLSearchParams(window.location.search);
      const queryEmail = params.get("email");
      if (queryEmail) {
        setEmail(queryEmail);
      }
    }
  }, []);

  useEffect(() => {
    if (cooldown <= 0) return;
    const timer = setInterval(() => {
      setCooldown((prev) => Math.max(0, prev - 1));
    }, 1000);
    return () => clearInterval(timer);
  }, [cooldown]);

  useEffect(() => {
    inputRefs.current[0]?.focus();
  }, []);

  function handleDigitChange(index: number, value: string) {
    const cleanChar = value.replace(/\D/g, "").slice(-1);
    const nextDigits = [...digits];
    nextDigits[index] = cleanChar;
    setDigits(nextDigits);

    if (cleanChar && index < 5) {
      inputRefs.current[index + 1]?.focus();
    }
  }

  function handleKeyDown(index: number, e: React.KeyboardEvent<HTMLInputElement>) {
    if (e.key === "Backspace" && !digits[index] && index > 0) {
      inputRefs.current[index - 1]?.focus();
    }
  }

  function handlePaste(e: React.ClipboardEvent<HTMLInputElement>) {
    e.preventDefault();
    const pasteData = e.clipboardData.getData("text").replace(/\D/g, "").slice(0, 6);
    if (!pasteData) return;

    const nextDigits = [...digits];
    for (let i = 0; i < 6; i++) {
      nextDigits[i] = pasteData[i] || "";
    }
    setDigits(nextDigits);

    const nextFocusIndex = Math.min(pasteData.length, 5);
    inputRefs.current[nextFocusIndex]?.focus();
  }

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    const otpCode = digits.join("");
    if (otpCode.length !== 6) {
      await folioSwal.warning("Kode Belum Lengkap", "Masukkan 6 digit kode OTP secara lengkap.");
      return;
    }

    if (!email) {
      await folioSwal.error("Email Tidak Ditemukan", "Silakan lakukan pendaftaran ulang.");
      return;
    }

    setLoading(true);
    try {
      const res = await fetch("/api/auth/verify-otp", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, code: otpCode }),
      });
      const data = await res.json().catch(() => ({}));

      if (!res.ok) {
        setLoading(false);
        await folioSwal.error("Verifikasi Gagal", data.error ?? "Periksa kembali kode OTP kamu.");
        return;
      }

      setLoading(false);
      await folioSwal.success("Verifikasi Berhasil!", "Akun kamu sudah aktif. Silakan masuk menggunakan password kamu.");
      router.replace(`/login?email=${encodeURIComponent(email)}`);
    } catch {
      setLoading(false);
      await folioSwal.error("Koneksi Bermasalah", "Gagal menghubungi server. Periksa koneksi internet kamu.");
    }
  }

  async function handleResend() {
    if (cooldown > 0 || resending) return;
    if (!email) {
      await folioSwal.error("Email Tidak Ditemukan", "Silakan daftar ulang.");
      return;
    }

    setResending(true);
    try {
      const res = await fetch("/api/auth/resend-otp", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email }),
      });
      const data = await res.json().catch(() => ({}));

      if (!res.ok) {
        setResending(false);
        await folioSwal.error("Gagal Mengirim Ulang", data.error ?? "Gagal mengirim ulang kode OTP.");
        return;
      }

      setCooldown(60);
      setDigits(["", "", "", "", "", ""]);
      inputRefs.current[0]?.focus();
      void folioSwal.toast("success", "Kode OTP baru telah dikirim ke email kamu.");
    } catch {
      await folioSwal.error("Koneksi Bermasalah", "Gagal menghubungi server saat meminta kirim ulang.");
    } finally {
      setResending(false);
    }
  }

  return (
    <AuthLayout>
      <ProcessingOverlay
        open={loading || resending}
        title={resending ? "Mengirim ulang kode OTP..." : "Memverifikasi kode OTP..."}
        subtitle={
          resending
            ? "Membuat kode verifikasi baru dan mengirimkannya ke email kamu."
            : "Memeriksa kecocokan kode OTP dan mengaktifkan akunmu."
        }
      />

      <div className="overflow-hidden rounded-2xl border border-border bg-white shadow-lg shadow-text/5">
        <div className="h-1.5 w-full bg-primary" aria-hidden="true" />
        <div className="p-7 sm:p-8">
          <div className="text-center">
            <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-primary text-white">
              <svg viewBox="0 0 24 24" className="h-7 w-7" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                <rect x="3" y="5" width="18" height="14" rx="2" />
                <path d="M3 7l9 6 9-6" />
              </svg>
            </div>
            <h1 className="text-2xl font-extrabold tracking-tight text-text">Verifikasi Email Kamu</h1>
            <p className="mt-2 text-sm text-secondary">
              Kami telah mengirimkan 6 digit kode OTP ke:
            </p>
            <p className="mt-1 break-all font-semibold text-text">
              {email || "email kamu"}
            </p>
            <p className="mt-1 text-xs text-secondary">
              Kode berlaku selama <strong>10 menit</strong>.
            </p>
          </div>

          <form onSubmit={handleSubmit} className="mt-7 space-y-5">
            <div className="flex justify-between gap-2 sm:gap-3" onPaste={handlePaste}>
              {digits.map((digit, index) => (
                <input
                  key={index}
                  ref={(el) => {
                    inputRefs.current[index] = el;
                  }}
                  type="text"
                  inputMode="numeric"
                  maxLength={1}
                  value={digit}
                  onChange={(e) => handleDigitChange(index, e.target.value)}
                  onKeyDown={(e) => handleKeyDown(index, e)}
                  className="h-12 w-12 rounded-xl border border-border bg-background text-center text-xl font-bold text-text outline-none transition-all focus:border-primary focus:bg-white focus:ring-2 focus:ring-primary/20 sm:h-14 sm:w-14 sm:text-2xl"
                  autoComplete="one-time-code"
                />
              ))}
            </div>

            <button
              type="submit"
              disabled={loading || digits.join("").length !== 6}
              className="w-full rounded-xl bg-primary py-3 text-sm font-semibold text-white shadow-sm transition-colors hover:bg-deep disabled:opacity-60"
            >
              {loading ? "Memverifikasi..." : "Verifikasi & Aktifkan Akun"}
            </button>
          </form>

          <div className="mt-6 border-t border-border pt-5 text-center text-sm">
            <p className="text-secondary">Tidak menerima kode OTP?</p>
            {cooldown > 0 ? (
              <p className="mt-1.5 text-xs text-secondary">
                Kirim ulang tersedia dalam <span className="font-semibold text-deep">{cooldown} detik</span>
              </p>
            ) : (
              <button
                type="button"
                onClick={handleResend}
                disabled={resending}
                className="mt-1.5 font-semibold text-deep transition-colors hover:text-primary disabled:opacity-50"
              >
                {resending ? "Mengirim ulang..." : "Kirim Ulang Kode OTP"}
              </button>
            )}
          </div>

          <p className="mt-5 text-center text-xs text-secondary">
            Salah memasukkan email?{" "}
            <Link className="font-semibold text-deep transition-colors hover:text-primary" href="/register">
              Daftar ulang
            </Link>
            {" · "}
            <Link className="font-semibold text-deep transition-colors hover:text-primary" href="/login">
              Masuk
            </Link>
          </p>
        </div>
      </div>
    </AuthLayout>
  );
}
