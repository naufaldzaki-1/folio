"use client";
import { FormEvent, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { AuthLayout } from "@/components/auth/AuthLayout";
import { ProcessingOverlay } from "@/components/shared/ProcessingOverlay";
import { folioSwal } from "@/lib/swal";
import { connectionMessage } from "@/lib/ui-messages";
import { checkPasswordRules, validateEmail, validateName, validatePassword } from "@/lib/validation";

export function AuthForm({ mode }: { mode: "login" | "register" }) {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [emailInput, setEmailInput] = useState("");
  const [passwordInput, setPasswordInput] = useState("");
  const [formError, setFormError] = useState("");
  const [showPassword, setShowPassword] = useState(false);

  // Baca query parameter saat halaman dimuat
  useEffect(() => {
    if (typeof window !== "undefined") {
      const params = new URLSearchParams(window.location.search);
      const prefillEmail = params.get("email");
      if (prefillEmail) {
        setEmailInput(prefillEmail);
      }
      if (params.get("verified") === "1") {
        void folioSwal.success(
          "Email Terverifikasi!",
          "Akun kamu sudah aktif. Silakan masukkan password untuk masuk.",
        );
      }
    }
  }, []);

  const passwordRules = checkPasswordRules(passwordInput);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setFormError("");

    const form = event.currentTarget;
    const data = Object.fromEntries(new FormData(form));
    const rawName = (data.name as string) ?? "";
    const rawEmail = (data.email as string) ?? "";
    const rawPassword = (data.password as string) ?? "";

    if (mode === "register") {
      const nameCheck = validateName(rawName);
      if (!nameCheck.valid) {
        setFormError(nameCheck.error ?? "Nama lengkap tidak valid.");
        return;
      }
    }

    const emailCheck = validateEmail(rawEmail);
    if (!emailCheck.valid) {
      setFormError(emailCheck.error ?? "Format email tidak valid.");
      return;
    }

    if (mode === "register") {
      const passwordCheck = validatePassword(rawPassword);
      if (!passwordCheck.valid) {
        setFormError(passwordCheck.error ?? "Password tidak memenuhi syarat.");
        return;
      }
    } else if (!rawPassword) {
      setFormError("Password wajib diisi.");
      return;
    }

    setLoading(true);
    let response: Response;
    try {
      response = await fetch(`/api/auth/${mode}`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      });
    } catch {
      setLoading(false);
      await folioSwal.error("Koneksi Bermasalah", connectionMessage);
      return;
    }

    const result = await response.json().catch(() => ({}));
    if (!response.ok) {
      setLoading(false);
      const message = result.error ?? "Permintaan gagal. Coba lagi.";
      if (response.status === 403 && result.unverified) {
        const targetEmail = result.email || emailCheck.email;
        await folioSwal.unverifiedAccount(message, () => {
          router.push(`/verify-otp?email=${encodeURIComponent(targetEmail)}`);
        });
        return;
      }
      setFormError(message);
      await folioSwal.error(mode === "login" ? "Gagal Masuk" : "Pendaftaran Gagal", message);
      return;
    }

    if (mode === "register") {
      router.replace(`/verify-otp?email=${encodeURIComponent(emailCheck.email)}`);
      return;
    }

    // Langsung arahkan ke dashboard tanpa menunggu notifikasi/toast hilang
    router.replace("/dashboard");
    router.refresh();
  }

  return (
    <AuthLayout>
      <ProcessingOverlay
        open={loading}
        title={mode === "login" ? "Sedang masuk..." : "Mendaftarkan akun..."}
        subtitle={
          mode === "login"
            ? "Memverifikasi akun dan membuka dashboard kamu."
            : "Menyimpan data akun dan mengirimkan kode OTP ke email kamu."
        }
      />

      <div className="overflow-hidden rounded-2xl border border-border bg-white shadow-lg shadow-text/5">
        <div className="h-1.5 w-full bg-primary" aria-hidden="true" />
        <div className="p-7 sm:p-8">
          <h1 className="text-2xl font-extrabold tracking-tight text-text">
            {mode === "login" ? "Selamat datang kembali" : "Buat akun FOLIO"}
          </h1>
          <p className="mt-1.5 text-sm leading-6 text-secondary">
            {mode === "login"
              ? "Masuk untuk melanjutkan perjalanan kariermu."
              : "Mulai perjalanan pengembangan kariermu secara terarah."}
          </p>

          {formError && (
            <div
              role="alert"
              className="mt-5 rounded-xl border border-red-300 bg-white px-4 py-3 text-xs font-medium leading-5 text-red-700"
            >
              {formError}
            </div>
          )}

          <form onSubmit={submit} noValidate className="mt-6 space-y-4">
            {mode === "register" && (
              <label className="block text-sm font-semibold text-text">
                Nama lengkap
                <input
                  name="name"
                  type="text"
                  required
                  minLength={2}
                  maxLength={100}
                  onChange={() => formError && setFormError("")}
                  className="mt-1.5 w-full rounded-xl border-border px-3.5 py-2.5 text-sm font-normal"
                  placeholder="Nama kamu"
                />
              </label>
            )}

            <label className="block text-sm font-semibold text-text">
              Email
              <input
                name="email"
                type="email"
                required
                value={emailInput}
                onChange={(e) => {
                  setEmailInput(e.target.value);
                  if (formError) setFormError("");
                }}
                className="mt-1.5 w-full rounded-xl border-border px-3.5 py-2.5 text-sm font-normal"
                placeholder="nama@email.com"
              />
            </label>

            <label className="block text-sm font-semibold text-text">
              Password
              <div className="relative mt-1.5">
                <input
                  name="password"
                  type={showPassword ? "text" : "password"}
                  minLength={8}
                  required
                  value={passwordInput}
                  onChange={(e) => {
                    setPasswordInput(e.target.value);
                    if (formError) setFormError("");
                  }}
                  className="w-full rounded-xl border-border py-2.5 pl-3.5 pr-24 text-sm font-normal"
                  placeholder={mode === "register" ? "Min. 8 karakter, 1 huruf besar & 1 simbol" : "Masukkan password"}
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((prev) => !prev)}
                  className="absolute right-1.5 top-1/2 min-h-[38px] -translate-y-1/2 rounded-lg px-3 py-1.5 text-xs font-semibold text-secondary hover:bg-background hover:text-deep"
                >
                  {showPassword ? "Sembunyi" : "Lihat"}
                </button>
              </div>
            </label>

            {mode === "register" && (
              <div className="rounded-xl border border-border bg-background p-3.5">
                <p className="text-xs font-semibold text-text">Syarat keamanan password:</p>
                <ul className="mt-2 space-y-1.5 text-xs">
                  {(
                    [
                      [passwordRules.minLength, "Minimal 8 karakter"],
                      [passwordRules.hasUppercase, "Minimal 1 huruf besar (A-Z)"],
                      [passwordRules.hasSymbol, "Minimal 1 simbol (contoh: !@#$%&)"],
                    ] as const
                  ).map(([ok, label]) => (
                    <li
                      key={label}
                      className={`flex items-center gap-2 ${
                        ok ? "font-semibold text-emerald-700" : "text-secondary"
                      }`}
                    >
                      <span
                        aria-hidden="true"
                        className={`flex h-4 w-4 shrink-0 items-center justify-center rounded-full text-[10px] font-bold ${
                          ok ? "bg-emerald-600 text-white" : "border border-border bg-white text-transparent"
                        }`}
                      >
                        ✓
                      </span>
                      <span>{label}</span>
                    </li>
                  ))}
                </ul>
              </div>
            )}

            <button
              type="submit"
              disabled={loading}
              className="mt-2 min-h-[44px] w-full rounded-xl bg-primary py-3 text-sm font-semibold text-white shadow-sm transition-all hover:bg-deep disabled:opacity-60"
            >
              {loading ? "Memproses..." : mode === "login" ? "Masuk" : "Daftar"}
            </button>
          </form>

          <p className="mt-6 border-t border-border pt-5 text-center text-sm text-secondary">
            {mode === "login" ? "Belum punya akun? " : "Sudah punya akun? "}
            <Link
              className="font-semibold text-deep transition-colors hover:text-primary"
              href={mode === "login" ? "/register" : "/login"}
            >
              {mode === "login" ? "Daftar" : "Masuk"}
            </Link>
          </p>
        </div>
      </div>
    </AuthLayout>
  );
}
