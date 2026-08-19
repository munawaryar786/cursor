"use client";
import Link from "next/link";
import { useLanguage } from "@/lib/i18n/LanguageContext";
import LanguageSwitcher from "@/components/shared/LanguageSwitcher";

export default function Footer() {
  const { t } = useLanguage();
  const services = [
    { icon: "🚕", name: t("svc.standard"), href: "/taxi" },
    { icon: "♿", name: t("svc.accessible"), href: "/accessible-transport" },
    { icon: "👴", name: t("svc.senior"), href: "/seniors" },
    { icon: "👧", name: t("svc.children"), href: "/children" },
    { icon: "✈️", name: t("svc.airport"), href: "/airport" },
    { icon: "🔑", name: t("services.rental.title"), href: "/car-rental" },
  ];
  const company = [
    { icon: "ℹ️", name: t("nav.about"), href: "/about" },
    { icon: "❓", name: t("nav.faq"), href: "/faq" },
    { icon: "📞", name: t("nav.contact"), href: "/contact" },
    { icon: "🚗", name: t("nav.driverPortal"), href: "/driver-login" },
    { icon: "🔒", name: t("footer.privacy"), href: "/privacy" },
    { icon: "📄", name: t("footer.terms"), href: "/terms" },
    { icon: "🛡️", name: t("footer.gdprLink", "GDPR"), href: "/gdpr" },
  ];

  return (
    <footer className="bg-drivo-navy border-t border-white/5">
      <div className="container-main py-16">
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-10">
          <div className="sm:col-span-2 md:col-span-1">
            <div className="flex items-center gap-3 mb-5">
              <div className="w-10 h-10 bg-white/10 rounded-xl flex items-center justify-center">
                <span className="text-white font-extrabold text-xl">D</span>
              </div>
              <span className="text-[22px] font-extrabold text-white tracking-tight">drivo</span>
            </div>
            <p className="text-[14px] text-white/50 leading-relaxed mb-6">{t("footer.tagline")}</p>
            <div className="flex flex-wrap gap-2 mb-5">
              <span className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-white/5 border border-white/10 text-[12px] text-white/50">
                {t("footer.licensed")}
              </span>
              <span className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-white/5 border border-white/10 text-[12px] text-white/50">
                {t("footer.accessible")}
              </span>
              <span className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-white/5 border border-white/10 text-[12px] text-white/50">
                {t("footer.gdpr")}
              </span>
            </div>
            <LanguageSwitcher variant="dark" />
          </div>
          <div>
            <h4 className="text-[14px] font-bold text-white/85 uppercase tracking-wider mb-5">
              {t("footer.services")}
            </h4>
            <ul className="space-y-3">
              {services.map((s) => (
                <li key={s.href}>
                  <Link href={s.href} className="flex items-center gap-2 text-[14px] text-white/55 hover:text-white transition-colors">
                    <span className="text-[16px] leading-none">{s.icon}</span>
                    <span className="font-medium">{s.name}</span>
                  </Link>
                </li>
              ))}
            </ul>
          </div>
          <div>
            <h4 className="text-[14px] font-bold text-white/85 uppercase tracking-wider mb-5">
              {t("footer.companyTitle")}
            </h4>
            <ul className="space-y-3">
              {company.map((c) => (
                <li key={c.href}>
                  <Link href={c.href} className="flex items-center gap-2 text-[14px] text-white/55 hover:text-white transition-colors">
                    <span className="text-[16px] leading-none">{c.icon}</span>
                    <span className="font-medium">{c.name}</span>
                  </Link>
                </li>
              ))}
            </ul>
          </div>
          <div>
            <h4 className="text-[14px] font-bold text-white/85 uppercase tracking-wider mb-5">
              {t("footer.contactTitle")}
            </h4>
            <div className="space-y-3 text-[14px] text-white/55">
              <p className="flex items-center gap-2">📍 {t("footer.bratislava")}</p>
              <a href="tel:+421908467335" className="flex items-center gap-2 hover:text-white transition-colors">
                📞 +421 908 467 335
              </a>
              <a href="mailto:info@drivo.sk" className="flex items-center gap-2 hover:text-white transition-colors">
                📧 info@drivo.sk
              </a>
              <a href="https://wa.me/421908467335" className="flex items-center gap-2 hover:text-drivo-green transition-colors">
                💬 {t("common.whatsapp")}
              </a>
            </div>
            <div className="mt-6 p-4 bg-white/5 rounded-2xl border border-white/10">
              <p className="text-[12px] font-bold text-drivo-amber tracking-wide mb-1">{t("footer.wavSoon")}</p>
              <p className="text-[12px] text-white/40">{t("footer.wavNote")}</p>
            </div>
          </div>
        </div>
      </div>
      <div className="border-t border-white/5">
        <div className="container-main py-6 flex flex-col sm:flex-row items-center justify-between gap-3">
          <p className="text-[13px] text-white/35">{t("footer.rightsYear")}</p>
          <p className="text-[13px] text-white/25">{t("footer.gdprCompliant")}</p>
        </div>
      </div>
    </footer>
  );
}
