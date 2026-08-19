"use client";

import { useState, useRef } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import Header from "@/components/layout/Header";
import Footer from "@/components/layout/Footer";
import { saveCustomerSession } from "@/lib/customer-session";
import { useLanguage } from "@/lib/i18n/LanguageContext";

type Step = "phone" | "password" | "otp" | "create-password";
type Mode = "login" | "register";

export default function CustomerAuthForm({ mode }: { mode: Mode }) {
  const router = useRouter();
  const { t } = useLanguage();
  const isRegister = mode === "register";
  const [step, setStep] = useState<Step>("phone");
  const [phoneCode, setPhoneCode] = useState("+421");
  const [phone, setPhone] = useState("");
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [otp, setOtp] = useState(["", "", "", "", "", ""]);
  const [devOtp, setDevOtp] = useState<string | undefined>();
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const otpRefs = useRef<(HTMLInputElement | null)[]>([]);

  const fullPhone = phoneCode + phone.replace(/\s/g, "");
  const otpCode = otp.join("");

  const handlePhoneContinue = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ phone: fullPhone, phoneCode }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Could not check phone");

      if (isRegister) {
        if (data.exists) {
          throw new Error(t("auth.exists"));
        }
        const otpRes = await fetch("/api/otp/send", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ phone: fullPhone, purpose: "register" }),
        });
        const otpData = await otpRes.json();
        if (!otpRes.ok) throw new Error(otpData.error || "Could not send code");
        if (otpData.devOtp) setDevOtp(otpData.devOtp);
        setStep("otp");
      } else {
        if (!data.exists) {
          throw new Error(t("auth.noAccountErr"));
        }
        setStep("password");
      }
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : t("book.errGeneric"));
    } finally {
      setLoading(false);
    }
  };

  const handlePasswordLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ phone: fullPhone, phoneCode, password }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Invalid credentials");
      saveCustomerSession(data);
      router.push("/account");
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : t("auth.signingIn"));
    } finally {
      setLoading(false);
    }
  };

  const handleOtpContinue = async () => {
    if (otpCode.length !== 6) {
      setError(t("auth.enter6"));
      return;
    }
    setError("");
    setLoading(true);
    try {
      const res = await fetch("/api/otp/verify", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ phone: fullPhone, code: otpCode, purpose: "register" }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Invalid code");
      setStep("create-password");
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : t("otp.failed"));
    } finally {
      setLoading(false);
    }
  };

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    if (password !== confirm) {
      setError(t("auth.mismatch"));
      return;
    }
    setLoading(true);
    try {
      const res = await fetch("/api/auth/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          phone: fullPhone,
          phoneCode,
          code: otpCode,
          password,
          fullName,
          email: email || null,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Registration failed");
      saveCustomerSession(data);
      router.push("/account");
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "Registration failed");
    } finally {
      setLoading(false);
    }
  };

  const handleResend = async () => {
    setError("");
    const otpRes = await fetch("/api/otp/send", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ phone: fullPhone, purpose: "register" }),
    });
    const otpData = await otpRes.json();
    if (!otpRes.ok) {
      setError(otpData.error || "Could not resend code");
      return;
    }
    setOtp(["", "", "", "", "", ""]);
    if (otpData.devOtp) setDevOtp(otpData.devOtp);
  };

  return (
    <>
      <Header />
      <main className="bg-drivo-bg-soft min-h-screen">
        <div className="bg-drivo-navy pt-28 pb-12">
          <div className="container-main max-w-lg">
            <h1 className="text-[32px] font-extrabold text-white mb-2">
              {isRegister ? t("auth.registerTitle") : t("auth.loginTitle")}
            </h1>
            <p className="text-white/50 text-[15px]">
              {isRegister ? t("auth.registerSub") : t("auth.loginSub")}
            </p>
          </div>
        </div>

        <section className="container-main max-w-lg -mt-6 pb-16">
          <div className="card">
            {error && (
              <div className="mb-5 p-4 bg-drivo-red-light border border-red-200 rounded-2xl">
                <p className="text-[13px] text-red-700 font-medium">{error}</p>
                {error.includes("register") && (
                  <Link href="/register" className="text-[13px] text-drivo-green font-semibold mt-2 inline-block">
                    {t("auth.goRegister")}
                  </Link>
                )}
                {error.includes("sign in") && (
                  <Link href="/login" className="text-[13px] text-drivo-green font-semibold mt-2 inline-block">
                    {t("auth.goLogin")}
                  </Link>
                )}
              </div>
            )}

            {step === "phone" && (
              <form onSubmit={handlePhoneContinue} className="space-y-5">
                <div>
                  <label className="text-[12px] font-semibold text-drivo-text-secondary mb-1.5 block">
                    {t("auth.phone")} *
                  </label>
                  <div className="flex gap-2">
                    <select
                      value={phoneCode}
                      onChange={(e) => setPhoneCode(e.target.value)}
                      className="input w-24 shrink-0"
                    >
                      <option>+421</option>
                      <option>+420</option>
                      <option>+43</option>
                      <option>+49</option>
                      <option>+44</option>
                    </select>
                    <input
                      type="tel"
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      placeholder="XXX XXX XXX"
                      className="input"
                      required
                      autoComplete="tel"
                    />
                  </div>
                </div>
                <button type="submit" className="btn-primary w-full" disabled={loading}>
                  {loading ? t("auth.checking") : t("auth.continue")}
                </button>
                <p className="text-center text-[13px] text-drivo-text-secondary">
                  {isRegister ? (
                    <>
                      {t("auth.hasAccount").split("?")[0]}?{" "}
                      <Link href="/login" className="text-drivo-green font-semibold">
                        {t("auth.signIn")}
                      </Link>
                    </>
                  ) : (
                    <>
                      {t("auth.noAccount").split("?")[0]}?{" "}
                      <Link href="/register" className="text-drivo-green font-semibold">
                        {t("auth.create")}
                      </Link>
                    </>
                  )}
                </p>
              </form>
            )}

            {step === "password" && (
              <form onSubmit={handlePasswordLogin} className="space-y-5">
                <p className="text-[13px] text-drivo-text-secondary">
                  {t("auth.welcomeBack", { phone: fullPhone })}
                </p>
                <div>
                  <label className="text-[12px] font-semibold text-drivo-text-secondary mb-1.5 block">
                    {t("auth.password")} *
                  </label>
                  <input
                    type="password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    className="input"
                    required
                    minLength={8}
                    autoComplete="current-password"
                  />
                </div>
                <button type="submit" className="btn-primary w-full" disabled={loading}>
                  {loading ? t("auth.signingIn") : t("auth.signIn")}
                </button>
                <div className="flex justify-between text-[13px]">
                  <button
                    type="button"
                    className="text-drivo-green font-medium"
                    onClick={() => {
                      setPassword("");
                      setStep("phone");
                    }}
                  >
                    {t("auth.useOther")}
                  </button>
                  <Link href="/forgot-password" className="text-drivo-text-secondary underline">
                    {t("auth.forgot")}
                  </Link>
                </div>
              </form>
            )}

            {step === "otp" && (
              <div className="text-center">
                <h2 className="text-[18px] font-bold text-drivo-text mb-2">{t("auth.verifyNumber")}</h2>
                <p className="text-[14px] text-drivo-text-secondary mb-6">
                  {t("auth.codeSent", { phone: fullPhone })}
                </p>
                {devOtp && (
                  <div className="mb-6 p-4 bg-amber-50 border-2 border-amber-300 rounded-2xl">
                    <p className="text-[12px] text-amber-800 font-semibold mb-2">
                      {t("auth.devOtp")}
                    </p>
                    <p className="text-3xl font-bold text-amber-900 tracking-widest">{devOtp}</p>
                  </div>
                )}
                <div className="flex justify-center gap-2 mb-6">
                  {otp.map((d, i) => (
                    <input
                      key={i}
                      ref={(el) => {
                        otpRefs.current[i] = el;
                      }}
                      type="text"
                      inputMode="numeric"
                      maxLength={1}
                      value={d}
                      onChange={(e) => {
                        const v = e.target.value.replace(/\D/g, "").slice(0, 1);
                        const next = [...otp];
                        next[i] = v;
                        setOtp(next);
                        if (v && i < 5) otpRefs.current[i + 1]?.focus();
                      }}
                      onKeyDown={(e) => {
                        if (e.key === "Backspace" && !otp[i] && i > 0) {
                          otpRefs.current[i - 1]?.focus();
                        }
                      }}
                      className="w-11 h-14 text-center text-xl font-bold rounded-2xl border-2 border-drivo-border focus:border-drivo-green outline-none"
                    />
                  ))}
                </div>
                <button
                  type="button"
                  onClick={handleOtpContinue}
                  className="btn-primary w-full"
                  disabled={loading}
                >
                  {loading ? t("otp.verifying") : t("auth.verify")}
                </button>
                <button
                  type="button"
                  onClick={handleResend}
                  className="mt-4 text-[13px] text-drivo-green font-medium"
                >
                  {t("auth.resend")}
                </button>
              </div>
            )}

            {step === "create-password" && (
              <form onSubmit={handleRegister} className="space-y-5">
                <h2 className="text-[18px] font-bold text-drivo-text">{t("auth.createPass")}</h2>
                <p className="text-[13px] text-drivo-text-secondary">
                  {t("auth.createPassSub")}
                </p>
                <div>
                  <label className="text-[12px] font-semibold text-drivo-text-secondary mb-1.5 block">
                    {t("auth.name")}
                  </label>
                  <input
                    type="text"
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    className="input"
                    autoComplete="name"
                  />
                </div>
                <div>
                  <label className="text-[12px] font-semibold text-drivo-text-secondary mb-1.5 block">
                    {t("auth.emailReset")}
                  </label>
                  <input
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="input"
                    autoComplete="email"
                  />
                </div>
                <div>
                  <label className="text-[12px] font-semibold text-drivo-text-secondary mb-1.5 block">
                    {t("auth.password")} *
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
                  {loading ? t("auth.creating") : t("auth.createAndSignIn")}
                </button>
              </form>
            )}
          </div>
        </section>
      </main>
      <Footer />
    </>
  );
}
