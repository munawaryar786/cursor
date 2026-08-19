"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { useLanguage } from "@/lib/i18n/LanguageContext";
import LanguageSwitcher from "@/components/shared/LanguageSwitcher";

export default function DriverLoginPage() {
  const router = useRouter();
  const { t } = useLanguage();
  const [phone, setPhone] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setLoading(true);

    try {
      const res = await fetch("/api/driver/auth", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ phone, password }),
      });

      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.error || "Login failed");
      }

      // Save driver session
      localStorage.setItem("drivo-driver", JSON.stringify(data.driver));
      localStorage.setItem("drivo-driver-token", data.token);
      router.push("/driver/dashboard");
    } catch (err: unknown) {
      const message =
        err instanceof Error ? err.message : t("driver.failed");
      setError(message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-green-800 via-green-700 to-green-900 px-4">
      <div className="w-full max-w-md">
        {/* Logo */}
        <div className="text-center mb-8">
          <div className="text-5xl mb-3">🚗</div>
          <h1 className="text-3xl font-bold text-white">DRIVO</h1>
          <p className="text-green-300 mt-1">{t("driver.portal")}</p>
          <div className="mt-4 flex justify-center">
            <LanguageSwitcher variant="dark" />
          </div>
        </div>

        {/* Login Card */}
        <div className="bg-white rounded-2xl shadow-2xl p-8">
          <h2 className="text-xl font-bold text-gray-900 mb-1">
            {t("driver.loginTitle")}
          </h2>
          <p className="text-sm text-gray-500 mb-6">
            {t("driver.loginSub")}
          </p>

          <form onSubmit={handleLogin} className="space-y-4">
            <div>
              <label
                htmlFor="phone"
                className="block text-sm font-semibold text-gray-700 mb-1.5"
              >
                {t("driver.phone")}
              </label>
              <input
                id="phone"
                type="tel"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="+421 912 345 678"
                required
                className="w-full h-12 px-4 border-2 border-gray-200 rounded-xl text-base focus:border-green-500 focus:ring-2 focus:ring-green-200 outline-none transition-all"
                autoComplete="tel"
              />
            </div>

            <div>
              <label
                htmlFor="password"
                className="block text-sm font-semibold text-gray-700 mb-1.5"
              >
                {t("driver.password")}
              </label>
              <input
                id="password"
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                required
                className="w-full h-12 px-4 border-2 border-gray-200 rounded-xl text-base focus:border-green-500 focus:ring-2 focus:ring-green-200 outline-none transition-all"
                autoComplete="current-password"
              />
            </div>

            {error && (
              <div className="p-3 bg-red-50 border border-red-200 rounded-xl">
                <p className="text-sm text-red-700 font-medium">❌ {error}</p>
              </div>
            )}

            <button
              type="submit"
              disabled={loading}
              className="w-full h-12 bg-green-700 hover:bg-green-800 text-white font-bold rounded-xl text-base transition-colors disabled:opacity-50"
            >
              {loading ? t("driver.signingIn") : t("driver.signIn")}
            </button>
          </form>

          <div className="mt-6 pt-4 border-t border-gray-100">
            <p className="text-xs text-gray-400 text-center">
              {t("driver.noAccess")}
            </p>

            <div className="mt-4 flex justify-center gap-4">
              <a
                href="tel:+421908467335"
                className="text-xs text-green-700 hover:text-green-800 font-medium"
              >
                📞 {t("driver.callAdmin")}
              </a>
              <a
                href="https://wa.me/421908467335"
                target="_blank"
                rel="noopener noreferrer"
                className="text-xs text-green-700 hover:text-green-800 font-medium"
              >
                💬 {t("driver.waAdmin")}
              </a>
            </div>
          </div>
        </div>

        {/* Dev hint */}
        {process.env.NODE_ENV === "development" && (
          <div className="mt-4 p-3 bg-white/10 rounded-xl text-center">
            <p className="text-xs text-green-300">
              🔧 Dev: First add a driver in Admin panel,
              <br />
              then use their phone + password &quot;driver123&quot;
            </p>
          </div>
        )}
      </div>
    </div>
  );
}