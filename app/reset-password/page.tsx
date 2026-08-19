"use client";

import { useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import Link from "next/link";
import Header from "@/components/layout/Header";
import Footer from "@/components/layout/Footer";
import { Suspense } from "react";
import { useLanguage } from "@/lib/i18n/LanguageContext";

function ResetPasswordForm() {
  const { t } = useLanguage();
  const router = useRouter();
  const searchParams = useSearchParams();
  const token = searchParams.get("token") || "";
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    if (password !== confirm) {
      setError(t("auth.mismatch"));
      return;
    }
    setLoading(true);
    try {
      const res = await fetch("/api/auth/reset-password", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ token, password }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Reset failed");
      router.push("/login");
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "Reset failed");
    } finally {
      setLoading(false);
    }
  };

  if (!token) {
    return (
      <p className="text-[14px] text-drivo-text-secondary">
        {t("auth.resetMissing")}{" "}
        <Link href="/forgot-password" className="text-drivo-green font-semibold">
          {t("auth.forgotTitle")}
        </Link>
        .
      </p>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-5">
      {error && (
        <div className="p-4 bg-drivo-red-light border border-red-200 rounded-2xl">
          <p className="text-[13px] text-red-700">{error}</p>
        </div>
      )}
      <div>
        <label className="text-[12px] font-semibold text-drivo-text-secondary mb-1.5 block">
          {t("auth.newPass")}
        </label>
        <input
          type="password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          className="input"
          required
          minLength={8}
          autoComplete="new-password"
        />
      </div>
      <div>
        <label className="text-[12px] font-semibold text-drivo-text-secondary mb-1.5 block">
          {t("auth.confirmPass")}
        </label>
        <input
          type="password"
          value={confirm}
          onChange={(e) => setConfirm(e.target.value)}
          className="input"
          required
          minLength={8}
          autoComplete="new-password"
        />
      </div>
      <button type="submit" className="btn-primary w-full" disabled={loading}>
        {loading ? t("auth.saving") : t("auth.savePass")}
      </button>
    </form>
  );
}

export default function ResetPasswordPage() {
  const { t } = useLanguage();
  return (
    <>
      <Header />
      <main className="bg-drivo-bg-soft min-h-screen">
        <div className="bg-drivo-navy pt-28 pb-12">
          <div className="container-main max-w-lg">
            <h1 className="text-[32px] font-extrabold text-white mb-2">{t("auth.resetTitle")}</h1>
            <p className="text-white/50 text-[15px]">{t("auth.resetSub")}</p>
          </div>
        </div>
        <section className="container-main max-w-lg -mt-6 pb-16">
          <div className="card">
            <Suspense fallback={<p className="text-drivo-text-muted text-[14px]">{t("pay.loading")}</p>}>
              <ResetPasswordForm />
            </Suspense>
          </div>
        </section>
      </main>
      <Footer />
    </>
  );
}
