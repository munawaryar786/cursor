"use client";

import { useState } from "react";
import Link from "next/link";
import Header from "@/components/layout/Header";
import Footer from "@/components/layout/Footer";
import { useLanguage } from "@/lib/i18n/LanguageContext";

export default function ForgotPasswordPage() {
  const { t } = useLanguage();
  const [email, setEmail] = useState("");
  const [sent, setSent] = useState(false);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      const res = await fetch("/api/auth/forgot-password", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Request failed");
      setSent(true);
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "Request failed");
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      <Header />
      <main className="bg-drivo-bg-soft min-h-screen">
        <div className="bg-drivo-navy pt-28 pb-12">
          <div className="container-main max-w-lg">
            <h1 className="text-[32px] font-extrabold text-white mb-2">{t("auth.forgotTitle")}</h1>
            <p className="text-white/50 text-[15px]">{t("auth.forgotSub")}</p>
          </div>
        </div>
        <section className="container-main max-w-lg -mt-6 pb-16">
          <div className="card">
            {sent ? (
              <div>
                <p className="text-[14px] text-drivo-text mb-4">
                  {t("auth.forgotSent")}
                </p>
                <Link href="/login" className="text-drivo-green font-semibold text-[14px]">
                  {t("auth.backSignIn")}
                </Link>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="space-y-5">
                {error && (
                  <div className="p-4 bg-drivo-red-light border border-red-200 rounded-2xl">
                    <p className="text-[13px] text-red-700">{error}</p>
                  </div>
                )}
                <div>
                  <label className="text-[12px] font-semibold text-drivo-text-secondary mb-1.5 block">
                    {t("auth.email")} *
                  </label>
                  <input
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="input"
                    required
                    autoComplete="email"
                  />
                </div>
                <button type="submit" className="btn-primary w-full" disabled={loading}>
                  {loading ? t("auth.sending") : t("auth.sendReset")}
                </button>
                <Link href="/login" className="block text-center text-[13px] text-drivo-text-secondary">
                  {t("auth.backSignIn")}
                </Link>
              </form>
            )}
          </div>
        </section>
      </main>
      <Footer />
    </>
  );
}
