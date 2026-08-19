"use client";
import { useState, useEffect } from "react";
import { useLanguage } from "@/lib/i18n/LanguageContext";

export default function CookieBanner() {
  const { t } = useLanguage();
  const [visible, setVisible] = useState(false);
  const [showDetails, setShowDetails] = useState(false);
  const [preferences, setPreferences] = useState({
    necessary: true,
    analytics: false,
    marketing: false,
  });

  useEffect(() => {
    const consent = localStorage.getItem("drivo_cookie_consent");
    if (!consent) setVisible(true);
  }, []);

  const persist = (prefs: typeof preferences) => {
    localStorage.setItem(
      "drivo_cookie_consent",
      JSON.stringify({ ...prefs, timestamp: new Date().toISOString(), version: "1.0" })
    );
    setVisible(false);
  };

  if (!visible) return null;

  return (
    <div className="fixed bottom-0 left-0 right-0 z-[60] p-4 md:p-6 animate-fade-up">
      <div className="max-w-3xl mx-auto bg-white rounded-3xl shadow-elevated border border-drivo-border-light p-6 md:p-8">
        <h3 className="text-[16px] font-bold text-drivo-text mb-1">{t("cookie.title")}</h3>
        <p className="text-[13px] text-drivo-text-secondary mb-4">{t("cookie.body")}</p>
        {showDetails && (
          <div className="mb-4 p-4 bg-gray-50 rounded-2xl space-y-3">
            <div>
              <p className="text-[14px] font-semibold text-drivo-text">{t("cookie.necessary")}</p>
              <p className="text-[12px] text-drivo-text-secondary">{t("cookie.necessaryD")}</p>
            </div>
            <label className="flex items-start justify-between gap-3">
              <div>
                <p className="text-[14px] font-semibold text-drivo-text">{t("cookie.analytics")}</p>
                <p className="text-[12px] text-drivo-text-secondary">{t("cookie.analyticsD")}</p>
              </div>
              <input
                type="checkbox"
                checked={preferences.analytics}
                onChange={(e) => setPreferences((p) => ({ ...p, analytics: e.target.checked }))}
              />
            </label>
            <label className="flex items-start justify-between gap-3">
              <div>
                <p className="text-[14px] font-semibold text-drivo-text">{t("cookie.marketing")}</p>
                <p className="text-[12px] text-drivo-text-secondary">{t("cookie.marketingD")}</p>
              </div>
              <input
                type="checkbox"
                checked={preferences.marketing}
                onChange={(e) => setPreferences((p) => ({ ...p, marketing: e.target.checked }))}
              />
            </label>
          </div>
        )}
        <div className="flex flex-col sm:flex-row gap-3 mt-5">
          <button onClick={() => persist({ necessary: true, analytics: true, marketing: true })} className="btn-primary text-[13px] py-3">
            {t("cookie.acceptAll")}
          </button>
          <button onClick={() => setShowDetails(!showDetails)} className="btn-outline text-[13px] py-3">
            {showDetails ? t("cookie.hide") : t("cookie.customize")}
          </button>
          {showDetails && (
            <button onClick={() => persist(preferences)} className="btn-outline text-[13px] py-3">
              {t("cookie.save")}
            </button>
          )}
          <a href="/privacy" className="text-[13px] text-drivo-text-secondary underline py-3 text-center">
            {t("cookie.privacy")}
          </a>
        </div>
        <p className="text-[11px] text-drivo-text-muted mt-4 text-center">{t("cookie.change")}</p>
      </div>
    </div>
  );
}
