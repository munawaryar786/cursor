"use client";

import { useEffect, useRef, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import Header from "@/components/layout/Header";
import Footer from "@/components/layout/Footer";
import {
  clearCustomerSession,
  customerAuthHeaders,
  getCustomerAccessToken,
  saveCustomerSession,
  type CustomerSessionUser,
} from "@/lib/customer-session";
import { Suspense } from "react";
import { useLanguage } from "@/lib/i18n/LanguageContext";

function AccountBody() {
  const { t } = useLanguage();
  const router = useRouter();
  const searchParams = useSearchParams();
  const [user, setUser] = useState<CustomerSessionUser | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");

  const [phoneCode, setPhoneCode] = useState("+421");
  const [newPhone, setNewPhone] = useState("");
  const [otp, setOtp] = useState(["", "", "", "", "", ""]);
  const [otpSent, setOtpSent] = useState(false);
  const [devOtp, setDevOtp] = useState<string | undefined>();
  const [newEmail, setNewEmail] = useState("");
  const otpRefs = useRef<(HTMLInputElement | null)[]>([]);

  useEffect(() => {
    const emailStatus = searchParams.get("email");
    if (emailStatus === "verified") setNotice(t("auth.emailVerified"));
    if (emailStatus === "invalid") setError(t("auth.emailInvalid"));
  }, [searchParams]);

  useEffect(() => {
    const token = getCustomerAccessToken();
    if (!token) {
      router.push("/login");
      return;
    }
    (async () => {
      try {
        const res = await fetch("/api/auth/me", { headers: customerAuthHeaders() });
        if (res.status === 401) {
          clearCustomerSession();
          router.push("/login");
          return;
        }
        const data = await res.json();
        if (!res.ok) throw new Error(data.error || "Could not load account");
        setUser(data.user);
      } catch (err: unknown) {
        setError(err instanceof Error ? err.message : "Could not load account");
      } finally {
        setLoading(false);
      }
    })();
  }, [router]);

  const refreshUser = async () => {
    const res = await fetch("/api/auth/me", { headers: customerAuthHeaders() });
    const data = await res.json();
    if (res.ok) setUser(data.user);
  };

  const sendPhoneOtp = async () => {
    setError("");
    const phone = phoneCode + newPhone.replace(/\s/g, "");
    const res = await fetch("/api/otp/send", {
      method: "POST",
      headers: customerAuthHeaders(),
      body: JSON.stringify({ phone, purpose: "change_phone" }),
    });
    const data = await res.json();
    if (!res.ok) {
      setError(data.error || "Could not send code");
      return;
    }
    setOtpSent(true);
    if (data.devOtp) setDevOtp(data.devOtp);
  };

  const submitPhoneChange = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    const phone = phoneCode + newPhone.replace(/\s/g, "");
    const res = await fetch("/api/auth/change-phone", {
      method: "POST",
      headers: customerAuthHeaders(),
      body: JSON.stringify({ phone, phoneCode, code: otp.join("") }),
    });
    const data = await res.json();
    if (!res.ok) {
      setError(data.error || "Could not update phone");
      return;
    }
    const token = getCustomerAccessToken();
    const refresh = localStorage.getItem("drivo-customer-refresh-token") || "";
    if (token) saveCustomerSession({ accessToken: token, refreshToken: refresh, user: data.user });
    setUser(data.user);
    setNotice(t("auth.phoneUpdated"));
    setOtpSent(false);
    setNewPhone("");
    setOtp(["", "", "", "", "", ""]);
  };

  const submitEmailChange = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    const res = await fetch("/api/auth/change-email", {
      method: "POST",
      headers: customerAuthHeaders(),
      body: JSON.stringify({ email: newEmail }),
    });
    const data = await res.json();
    if (!res.ok) {
      setError(data.error || "Could not update email");
      return;
    }
    setNotice(data.message);
    setNewEmail("");
    await refreshUser();
  };

  if (loading) {
    return <p className="text-drivo-text-muted text-[14px]">{t("auth.loading")}</p>;
  }

  if (!user) return null;

  return (
    <div className="space-y-8">
      {error && (
        <div className="p-4 bg-drivo-red-light border border-red-200 rounded-2xl">
          <p className="text-[13px] text-red-700">{error}</p>
        </div>
      )}
      {notice && (
        <div className="p-4 bg-drivo-green-light border border-drivo-green/20 rounded-2xl">
          <p className="text-[13px] text-drivo-green-dark">{notice}</p>
        </div>
      )}

      <div>
        <h2 className="text-[18px] font-bold text-drivo-navy mb-3">{t("auth.yourAccount")}</h2>
        <p className="text-[14px] text-drivo-text-secondary">{t("auth.phone")}: {user.phone}</p>
        <p className="text-[14px] text-drivo-text-secondary">
          {t("auth.email")}: {user.email || t("auth.notSet")} {user.emailVerified ? t("auth.verified") : ""}
        </p>
        {user.fullName && (
          <p className="text-[14px] text-drivo-text-secondary">{t("auth.name")}: {user.fullName}</p>
        )}
      </div>

      <form onSubmit={submitPhoneChange} className="space-y-4 pt-4 border-t border-drivo-border-light">
        <h3 className="text-[16px] font-bold text-drivo-text">{t("auth.changePhone")}</h3>
        <p className="text-[12px] text-drivo-text-muted">{t("auth.phoneOtpHint")}</p>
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
            value={newPhone}
            onChange={(e) => setNewPhone(e.target.value)}
            className="input"
            placeholder={t("auth.newNumber")}
            required
          />
        </div>
        {!otpSent ? (
          <button type="button" onClick={sendPhoneOtp} className="btn-outline w-full">
            {t("auth.sendOtp")}
          </button>
        ) : (
          <>
            {devOtp && (
              <p className="text-[12px] text-amber-800">Dev OTP: {devOtp}</p>
            )}
            <div className="flex justify-center gap-2">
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
                  className="w-11 h-12 text-center font-bold rounded-xl border-2 border-drivo-border"
                />
              ))}
            </div>
            <button type="submit" className="btn-primary w-full">
              {t("auth.savePhone")}
            </button>
          </>
        )}
      </form>

      <form onSubmit={submitEmailChange} className="space-y-4 pt-4 border-t border-drivo-border-light">
        <h3 className="text-[16px] font-bold text-drivo-text">{t("auth.changeEmail")}</h3>
        <p className="text-[12px] text-drivo-text-muted">
          {t("auth.emailLinkHint")}
        </p>
        <input
          type="email"
          value={newEmail}
          onChange={(e) => setNewEmail(e.target.value)}
          className="input"
          placeholder="new@email.com"
          required
        />
        <button type="submit" className="btn-primary w-full">
          {t("auth.sendVerifyEmail")}
        </button>
      </form>

      <button
        type="button"
        className="text-[13px] text-drivo-text-muted underline"
        onClick={() => {
          clearCustomerSession();
          router.push("/login");
        }}
      >
        {t("auth.signOut")}
      </button>
    </div>
  );
}

export default function AccountPage() {
  const { t } = useLanguage();
  return (
    <>
      <Header />
      <main className="bg-drivo-bg-soft min-h-screen">
        <div className="bg-drivo-navy pt-28 pb-12">
          <div className="container-main max-w-lg">
            <h1 className="text-[32px] font-extrabold text-white mb-2">{t("auth.accountTitle")}</h1>
            <p className="text-white/50 text-[15px]">{t("auth.accountSub")}</p>
          </div>
        </div>
        <section className="container-main max-w-lg -mt-6 pb-16">
          <div className="card">
            <Suspense fallback={<p className="text-drivo-text-muted text-[14px]">{t("pay.loading")}</p>}>
              <AccountBody />
            </Suspense>
          </div>
        </section>
      </main>
      <Footer />
    </>
  );
}
