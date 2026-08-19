"use client";
import { useState, useEffect } from "react";
import Link from "next/link";
import { SERVICES } from "@/lib/constants";
import { useLanguage } from "@/lib/i18n/LanguageContext";
import LanguageSwitcher from "@/components/shared/LanguageSwitcher";

export default function Header() {
  const { t } = useLanguage();
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [servicesOpen, setServicesOpen] = useState(false);

  useEffect(() => {
    const handler = () => setScrolled(window.scrollY > 20);
    window.addEventListener("scroll", handler);
    return () => window.removeEventListener("scroll", handler);
  }, []);

  useEffect(() => {
    document.body.style.overflow = open ? "hidden" : "";
    return () => {
      document.body.style.overflow = "";
    };
  }, [open]);

  const serviceKeys = [
    { href: "/taxi", name: t("svc.standard"), desc: t("svc.standardB") },
    { href: "/accessible-transport", name: t("svc.accessible"), desc: t("svc.accessibleB") },
    { href: "/seniors", name: t("svc.senior"), desc: t("svc.seniorB") },
    { href: "/children", name: t("svc.children"), desc: t("svc.childrenB") },
    { href: "/airport", name: t("svc.airport"), desc: t("svc.airportB") },
    { href: "/car-rental", name: t("services.rental.title"), desc: t("services.rental.desc") },
  ];

  const nav = [
    { href: "/about", name: t("nav.about") },
    { href: "/faq", name: t("nav.faq") },
    { href: "/contact", name: t("nav.contact") },
  ];

  return (
    <header
      className={`fixed top-0 left-0 right-0 z-50 transition-all duration-300 ${
        scrolled
          ? "bg-white/90 backdrop-blur-xl shadow-soft border-b border-drivo-border-light"
          : "bg-transparent"
      }`}
    >
      <div className="container-main">
        <div className="flex items-center justify-between h-[72px]">
          <Link href="/" className="flex items-center gap-2.5">
            <div
              className={`w-9 h-9 rounded-xl flex items-center justify-center transition-colors ${
                scrolled ? "bg-drivo-navy" : "bg-white"
              }`}
            >
              <span className={`font-extrabold text-lg ${scrolled ? "text-white" : "text-drivo-navy"}`}>
                D
              </span>
            </div>
            <span
              className={`text-[22px] font-extrabold tracking-tight transition-colors ${
                scrolled ? "text-drivo-navy" : "text-white"
              }`}
            >
              drivo
            </span>
          </Link>

          <nav className="hidden lg:flex items-center gap-1">
            <div
              className="relative"
              onMouseEnter={() => setServicesOpen(true)}
              onMouseLeave={() => setServicesOpen(false)}
            >
              <button
                className={`btn-ghost ${scrolled ? "text-drivo-text" : "text-white/90 hover:bg-white/10"}`}
              >
                {t("nav.services")}
                <svg
                  className={`w-4 h-4 transition-transform ${servicesOpen ? "rotate-180" : ""}`}
                  fill="none"
                  viewBox="0 0 24 24"
                  stroke="currentColor"
                >
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                </svg>
              </button>
              {servicesOpen && (
                <div className="absolute top-full left-1/2 -translate-x-1/2 w-[420px] pt-3 animate-scale-in">
                  <div className="bg-white rounded-3xl shadow-elevated border border-drivo-border-light p-2">
                    {SERVICES.map((s, i) => (
                      <Link
                        key={s.href}
                        href={s.href}
                        className="flex items-center gap-3.5 px-4 py-3 rounded-2xl hover:bg-drivo-bg-soft transition-colors group"
                      >
                        <span className="text-2xl w-10 h-10 bg-drivo-bg-soft group-hover:bg-white rounded-xl flex items-center justify-center shrink-0 transition-colors">
                          {s.icon}
                        </span>
                        <div className="flex-1">
                          <div className="flex items-center gap-2">
                            <span className="text-[14px] font-semibold text-drivo-text">
                              {serviceKeys[i]?.name}
                            </span>
                          </div>
                          <span className="text-[12px] text-drivo-text-muted">{serviceKeys[i]?.desc}</span>
                        </div>
                      </Link>
                    ))}
                  </div>
                </div>
              )}
            </div>
            {nav.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                className={`btn-ghost ${scrolled ? "" : "text-white/90 hover:bg-white/10"}`}
              >
                {link.name}
              </Link>
            ))}
          </nav>

          <div className="hidden lg:flex items-center gap-2">
            <LanguageSwitcher variant={scrolled ? "light" : "dark"} />
            <Link
              href="/driver-login"
              className={`btn-ghost text-[13px] ${
                scrolled ? "text-drivo-text-secondary" : "text-white/70 hover:bg-white/10"
              }`}
            >
              {t("nav.driverPortal")}
            </Link>
            <Link href="/book" className="btn-primary text-[14px] py-3 px-6">
              {t("nav.book")}
              <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M17 8l4 4m0 0l-4 4m4-4H3" />
              </svg>
            </Link>
          </div>

          <div className="flex lg:hidden items-center gap-2">
            <LanguageSwitcher variant={scrolled ? "light" : "dark"} />
            <a
              href="tel:+421908467335"
              className={`w-11 h-11 rounded-xl flex items-center justify-center transition-colors ${
                scrolled ? "bg-drivo-green-light text-drivo-green-dark" : "bg-white/15 text-white"
              }`}
              aria-label={t("header.call")}
            >
              <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M3 5a2 2 0 012-2h3.28a1 1 0 01.948.684l1.498 4.493a1 1 0 01-.502 1.21l-2.257 1.13a11.042 11.042 0 005.516 5.516l1.13-2.257a1 1 0 011.21-.502l4.493 1.498a1 1 0 01.684.949V19a2 2 0 01-2 2h-1C9.716 21 3 14.284 3 6V5z"
                />
              </svg>
            </a>
            <button
              onClick={() => setOpen(!open)}
              className={`w-11 h-11 rounded-xl flex items-center justify-center transition-colors ${
                scrolled ? "hover:bg-drivo-bg-soft text-drivo-text" : "bg-white/15 text-white"
              }`}
              aria-label={t("header.menu")}
            >
              {open ? (
                <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                </svg>
              ) : (
                <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
                </svg>
              )}
            </button>
          </div>
        </div>
      </div>

      {open && (
        <div className="lg:hidden fixed inset-0 top-[72px] bg-white z-40 overflow-y-auto animate-fade-in">
          <div className="container-main py-6 space-y-2">
            <p className="text-[11px] font-bold uppercase tracking-widest text-drivo-text-muted px-4 mb-2">
              {t("nav.services")}
            </p>
            {SERVICES.map((s, i) => (
              <Link
                key={s.href}
                href={s.href}
                onClick={() => setOpen(false)}
                className="flex items-center gap-3.5 px-4 py-3.5 rounded-2xl hover:bg-drivo-bg-soft transition-colors"
              >
                <span className="text-xl w-10 h-10 bg-drivo-bg-soft rounded-xl flex items-center justify-center shrink-0">
                  {s.icon}
                </span>
                <div>
                  <span className="text-[15px] font-semibold text-drivo-text block">{serviceKeys[i]?.name}</span>
                  <span className="text-[12px] text-drivo-text-muted">{serviceKeys[i]?.desc}</span>
                </div>
              </Link>
            ))}
            <div className="border-t border-drivo-border-light my-4" />
            {nav.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                onClick={() => setOpen(false)}
                className="block px-4 py-3.5 text-[15px] font-medium text-drivo-text rounded-2xl hover:bg-drivo-bg-soft"
              >
                {link.name}
              </Link>
            ))}
            <Link
              href="/driver-login"
              onClick={() => setOpen(false)}
              className="block px-4 py-3.5 text-[15px] font-medium text-drivo-text-secondary rounded-2xl hover:bg-drivo-bg-soft"
            >
              {t("nav.driverPortal")}
            </Link>
            <div className="pt-4 space-y-3">
              <Link href="/book" onClick={() => setOpen(false)} className="btn-primary w-full">
                {t("nav.book")}
              </Link>
              <a href="https://wa.me/421908467335" className="btn-outline w-full border-green-200 text-green-600 hover:bg-green-50">
                {t("common.whatsapp")}
              </a>
            </div>
          </div>
        </div>
      )}
    </header>
  );
}
