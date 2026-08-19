"use client";
import { useState, useEffect } from "react";
import Link from "next/link";
import Header from "@/components/layout/Header";
import Footer from "@/components/layout/Footer";
import WhatsAppFloat from "@/components/layout/WhatsAppFloat";
import CookieBanner from "@/components/layout/CookieBanner";
import { SERVICES, WHATSAPP_URL } from "@/lib/constants";
import { useLanguage } from "@/lib/i18n/LanguageContext";

function Counter({ end, suffix = "", duration = 2000 }: { end: number; suffix?: string; duration?: number }) {
  const [count, setCount] = useState(0);
  useEffect(() => {
    let start = 0;
    const step = end / (duration / 16);
    const timer = setInterval(() => {
      start += step;
      if (start >= end) {
        setCount(end);
        clearInterval(timer);
      } else setCount(Math.floor(start));
    }, 16);
    return () => clearInterval(timer);
  }, [end, duration]);
  return (
    <>
      {count.toLocaleString()}
      {suffix}
    </>
  );
}

function Hero() {
  const { t } = useLanguage();
  const [p, setP] = useState(2);
  return (
    <section className="relative min-h-screen bg-drivo-navy overflow-hidden">
      <div className="absolute inset-0">
        <img
          src="https://images.unsplash.com/photo-1449965408869-eaa3f722e40d?w=1920&q=80"
          alt=""
          className="w-full h-full object-cover opacity-20"
        />
        <div className="absolute inset-0 bg-gradient-to-r from-drivo-navy via-drivo-navy/95 to-drivo-navy/70" />
      </div>
      <div className="relative container-main pt-32 md:pt-40 pb-20">
        <div className="grid lg:grid-cols-[1fr,440px] gap-12 lg:gap-16 items-start">
          <div className="max-w-2xl animate-fade-up">
            <div className="pill bg-white/10 text-white/80 backdrop-blur-sm border border-white/10 mb-8">
              <span className="w-1.5 h-1.5 bg-drivo-green rounded-full animate-pulse" />
              {t("home.badge")}
            </div>
            <h1 className="text-[40px] md:text-[56px] lg:text-[64px] font-extrabold text-white leading-[1.05] tracking-tight mb-6">
              {t("home.h1a")}
              <br />
              <span className="bg-gradient-to-r from-drivo-green to-emerald-300 bg-clip-text text-transparent">
                {t("home.h1b")}
              </span>
            </h1>
            <p className="text-[17px] md:text-[19px] text-white/60 leading-relaxed mb-10 max-w-lg">{t("home.lead")}</p>
            <div className="flex items-center gap-4 mb-10">
              <div className="flex -space-x-3">
                {[1, 2, 3, 4, 5].map((i) => (
                  <img
                    key={i}
                    src={`https://i.pravatar.cc/48?img=${i}`}
                    alt=""
                    className="w-10 h-10 rounded-full border-2 border-drivo-navy object-cover"
                  />
                ))}
              </div>
              <div>
                <div className="text-white font-bold text-[15px]">{t("home.happyRiders")}</div>
                <div className="flex items-center gap-1">
                  {[...Array(5)].map((_, i) => (
                    <span key={i} className="text-amber-400 text-[14px]">
                      ★
                    </span>
                  ))}
                  <span className="text-white/50 text-[13px] ml-1">4.9/5</span>
                </div>
              </div>
            </div>
            <div className="grid grid-cols-4 gap-6 max-w-md">
              {[
                { v: 2400, s: "+", l: t("home.statRiders") },
                { v: 50, s: "+", l: t("home.statDrivers") },
                { v: 15, s: "+", l: t("home.statVehicles") },
                { v: 6, s: "", l: t("home.statServices") },
              ].map((s) => (
                <div key={s.l}>
                  <div className="text-[24px] font-extrabold text-white">
                    <Counter end={s.v} suffix={s.s} />
                  </div>
                  <div className="text-[11px] text-white/40 mt-0.5">{s.l}</div>
                </div>
              ))}
            </div>
          </div>
          <div className="animate-fade-up" style={{ animationDelay: "0.15s" }}>
            <div className="bg-white rounded-4xl shadow-elevated p-7 md:p-8">
              <div className="flex items-center justify-between mb-6">
                <h2 className="text-[18px] font-bold text-drivo-text">{t("home.bookRide")}</h2>
                <span className="pill-green text-[11px]">{t("home.quick")}</span>
              </div>
              <div className="space-y-4">
                <div className="relative">
                  <div className="absolute left-4 top-1/2 -translate-y-1/2 w-3 h-3 bg-drivo-green rounded-full z-10" />
                  <input type="text" placeholder={t("home.pickup")} className="input pl-11" />
                </div>
                <div className="flex items-center pl-[21px]">
                  <div className="w-0.5 h-4 bg-drivo-border" />
                </div>
                <div className="relative -mt-3">
                  <div className="absolute left-4 top-1/2 -translate-y-1/2 w-3 h-3 bg-drivo-red rounded-sm z-10" />
                  <input type="text" placeholder={t("home.whereTo")} className="input pl-11" />
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="text-[12px] font-semibold text-drivo-text-secondary mb-1.5 block">{t("home.date")}</label>
                    <input type="date" className="input text-[14px]" />
                  </div>
                  <div>
                    <label className="text-[12px] font-semibold text-drivo-text-secondary mb-1.5 block">{t("home.time")}</label>
                    <input type="time" className="input text-[14px]" />
                  </div>
                </div>
                <div>
                  <label className="text-[12px] font-semibold text-drivo-text-secondary mb-1.5 block">{t("home.passengers")}</label>
                  <div className="flex items-center gap-3">
                    <button type="button" onClick={() => setP(Math.max(1, p - 1))} className="w-11 h-11 rounded-xl bg-drivo-bg-soft text-drivo-text font-medium text-lg hover:bg-drivo-border transition-colors flex items-center justify-center">
                      −
                    </button>
                    <span className="text-[20px] font-bold text-drivo-text w-8 text-center">{p}</span>
                    <button type="button" onClick={() => setP(Math.min(6, p + 1))} className="w-11 h-11 rounded-xl bg-drivo-bg-soft text-drivo-text font-medium text-lg hover:bg-drivo-border transition-colors flex items-center justify-center">
                      +
                    </button>
                    <span className="text-[12px] text-drivo-text-muted ml-auto">{t("home.max6")}</span>
                  </div>
                </div>
                <div className="flex items-center justify-between p-4 bg-drivo-purple-light/50 rounded-2xl">
                  <span className="text-[14px] font-medium text-drivo-text">{t("home.wheelchair")}</span>
                  <label className="relative inline-flex cursor-pointer">
                    <input type="checkbox" className="sr-only peer" />
                    <div className="w-12 h-7 bg-drivo-border rounded-full peer peer-checked:bg-drivo-green peer-checked:after:translate-x-5 after:content-[''] after:absolute after:top-[3px] after:left-[3px] after:bg-white after:rounded-full after:h-[22px] after:w-[22px] after:shadow-sm after:transition-all" />
                  </label>
                </div>
                <Link href="/book" className="btn-primary w-full text-[16px]">
                  {t("home.findRide")}
                </Link>
                <p className="text-center text-[12px] text-drivo-text-muted mt-2">
                  <a href={WHATSAPP_URL} className="text-drivo-green font-semibold hover:underline">
                    {t("home.orWhatsapp")}
                  </a>
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
      <div className="relative bg-white/5 backdrop-blur-sm border-t border-white/10 py-6">
        <div className="container-main flex flex-wrap items-center justify-center gap-8 md:gap-14">
          {[t("home.trusted1"), t("home.trusted2"), t("home.trusted3"), t("home.trusted4"), t("home.trusted5")].map((label) => (
            <span key={label} className="text-[13px] text-white/30 font-medium">
              {label}
            </span>
          ))}
        </div>
      </div>
      <div className="absolute bottom-0 left-0 right-0">
        <svg viewBox="0 0 1440 80" fill="none">
          <path d="M0 80h1440V40c-240 30-480 45-720 40S240 48 0 20v60z" fill="white" />
        </svg>
      </div>
    </section>
  );
}

function ServicesSection() {
  const { t } = useLanguage();
  const names = [t("svc.standard"), t("svc.accessible"), t("svc.senior"), t("svc.children"), t("svc.airport"), t("services.rental.title")];
  const descs = [t("svc.standardB"), t("svc.accessibleB"), t("svc.seniorB"), t("svc.childrenB"), t("svc.airportB"), t("services.rental.desc")];
  const images = [
    "https://images.unsplash.com/photo-1549317661-bd32c8ce0bbe?w=600&q=80",
    "https://images.unsplash.com/photo-1594608661623-aa0bd3a69d98?w=600&q=80",
    "https://images.unsplash.com/photo-1447005497901-b3e9ee359928?w=600&q=80",
    "https://images.unsplash.com/photo-1503454537195-1dcabb73ffb9?w=600&q=80",
    "https://images.unsplash.com/photo-1436491865332-7a61a109db05?w=600&q=80",
    "https://images.unsplash.com/photo-1449965408869-eaa3f722e40d?w=600&q=80",
  ];
  return (
    <section className="section bg-white" id="services">
      <div className="container-main">
        <div className="text-center mb-14">
          <span className="pill-green mb-5 inline-flex">{t("home.svcPill")}</span>
          <h2 className="text-[32px] md:text-[40px] font-extrabold text-drivo-navy tracking-tight mb-4">{t("home.mobilityTitle")}</h2>
          <p className="text-[16px] text-drivo-text-secondary max-w-xl mx-auto">{t("home.mobilitySub")}</p>
        </div>
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {SERVICES.map((s, i) => (
            <Link key={s.href} href={s.href} className="group rounded-3xl overflow-hidden bg-white border border-drivo-border-light shadow-soft hover:shadow-card hover:-translate-y-1 transition-all duration-300">
              <div className="relative h-48 overflow-hidden">
                <img src={images[i]} alt={names[i]} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" />
                <div className="absolute inset-0 bg-gradient-to-t from-black/50 to-transparent" />
                <span className="absolute bottom-4 left-4 text-3xl bg-white/20 backdrop-blur-sm w-12 h-12 rounded-2xl flex items-center justify-center">{s.icon}</span>
              </div>
              <div className="p-5">
                <h3 className="text-[16px] font-bold text-drivo-text mb-1.5 group-hover:text-drivo-green transition-colors">{names[i]}</h3>
                <p className="text-[13px] text-drivo-text-secondary mb-3">{descs[i]}</p>
                <span className="text-[13px] font-semibold text-drivo-green">{t("home.learnMore")} →</span>
              </div>
            </Link>
          ))}
        </div>
      </div>
    </section>
  );
}

export default function HomePage() {
  const { t } = useLanguage();
  return (
    <>
      <Header />
      <main>
        <Hero />
        <ServicesSection />
        <section className="container-main -mt-8 relative z-10">
          <div className="bg-gradient-to-r from-drivo-navy to-drivo-navy-light rounded-3xl overflow-hidden shadow-glow-navy">
            <div className="grid md:grid-cols-[1fr,300px] items-center">
              <div className="p-8 md:p-10">
                <span className="pill-amber text-[11px] mb-3 inline-flex">{t("home.wavSoon")}</span>
                <h3 className="text-[22px] font-bold text-white mb-2">{t("home.wavTitle")}</h3>
                <p className="text-[14px] text-white/50 max-w-md mb-5">{t("home.wavDesc")}</p>
                <Link href="/accessible-transport" className="btn-primary bg-white text-drivo-navy hover:bg-gray-100 shadow-none">
                  {t("home.learnMore")}
                </Link>
              </div>
              <div className="hidden md:block h-full">
                <img src="https://images.unsplash.com/photo-1558618666-fcd25c85f82e?w=400&q=80" alt="" className="w-full h-full object-cover" />
              </div>
            </div>
          </div>
        </section>
        <section className="section bg-drivo-bg-soft">
          <div className="container-main">
            <div className="text-center mb-14">
              <span className="pill-navy mb-5 inline-flex">{t("home.howPill")}</span>
              <h2 className="text-[32px] md:text-[40px] font-extrabold text-drivo-navy tracking-tight">{t("home.howTitle")}</h2>
            </div>
            <div className="grid md:grid-cols-3 gap-8 max-w-5xl mx-auto">
              {[
                { n: "01", t: t("home.how1t"), d: t("home.how1d"), img: "https://images.unsplash.com/photo-1596462502278-27bfdc403348?w=400&q=80" },
                { n: "02", t: t("home.how2t"), d: t("home.how2d"), img: "https://images.unsplash.com/photo-1556742049-0cfed4f6a45d?w=400&q=80" },
                { n: "03", t: t("home.how3t"), d: t("home.how3d"), img: "https://images.unsplash.com/photo-1581091226825-a6a2a5aee158?w=400&q=80" },
              ].map((s) => (
                <div key={s.n} className="card-elevated text-center group">
                  <div className="rounded-2xl overflow-hidden mb-5 h-40">
                    <img src={s.img} alt={s.t} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" />
                  </div>
                  <span className="text-[11px] font-bold text-drivo-green tracking-widest uppercase">{s.n}</span>
                  <h3 className="text-[17px] font-bold text-drivo-navy mt-2 mb-2">{s.t}</h3>
                  <p className="text-[14px] text-drivo-text-secondary">{s.d}</p>
                </div>
              ))}
            </div>
            <div className="text-center mt-12">
              <Link href="/book" className="btn-primary">
                {t("nav.book")}
              </Link>
            </div>
          </div>
        </section>
        <section className="section bg-white">
          <div className="container-main">
            <div className="grid lg:grid-cols-2 gap-14 items-center">
              <div>
                <span className="pill-purple mb-5 inline-flex">{t("home.accPill")}</span>
                <h2 className="text-[32px] md:text-[40px] font-extrabold text-drivo-navy tracking-tight mb-5">{t("home.ztpTitle")}</h2>
                <p className="text-[15px] text-drivo-text-secondary leading-relaxed mb-8">{t("home.ztpLead")}</p>
                <div className="grid grid-cols-2 gap-3">
                  {[1, 2, 3, 4, 5, 6].map((n) => (
                    <div key={n} className="flex items-center gap-3 p-3 rounded-2xl bg-drivo-purple-light/30">
                      <span className="text-[13px] font-medium text-drivo-text">{t(`home.who${n}`)}</span>
                    </div>
                  ))}
                </div>
              </div>
              <div className="card-elevated bg-gradient-to-br from-white to-drivo-purple-light/20">
                <h3 className="text-[20px] font-bold text-drivo-navy mb-6">{t("home.promise")}</h3>
                <div className="space-y-4">
                  {[1, 2, 3, 4, 5, 6].map((n) => (
                    <div key={n} className="flex items-center gap-3.5 p-3 rounded-xl">
                      <span className="text-[14px] text-drivo-text">{t(`home.promise${n}`)}</span>
                    </div>
                  ))}
                </div>
                <Link href="/accessible-transport" className="btn-dark w-full mt-8">
                  {t("home.bookAccessible")}
                </Link>
              </div>
            </div>
          </div>
        </section>
        <section className="section bg-drivo-bg-soft">
          <div className="container-main">
            <div className="text-center mb-14">
              <span className="pill-navy mb-5 inline-flex">{t("home.fleetPill")}</span>
              <h2 className="text-[32px] md:text-[40px] font-extrabold text-drivo-navy tracking-tight">{t("home.fleetTitle")}</h2>
            </div>
            <div className="grid md:grid-cols-3 gap-6 max-w-5xl mx-auto">
              {[
                { title: t("home.fleetStd"), sub: t("home.fleetStdSub"), img: "https://images.unsplash.com/photo-1549317661-bd32c8ce0bbe?w=500&q=80", features: [1, 2, 3, 4].map((n) => t(`home.fleetStd${n}`)), tag: "" },
                { title: t("home.fleet7"), sub: t("home.fleet7Sub"), img: "https://images.unsplash.com/photo-1519641471654-76ce0107ad1b?w=500&q=80", features: [1, 2, 3, 4].map((n) => t(`home.fleet7${n}`)), tag: t("home.popular") },
                { title: t("home.fleetWav"), sub: t("home.fleetWavSub"), img: "https://images.unsplash.com/photo-1558618666-fcd25c85f82e?w=500&q=80", features: [1, 2, 3, 4].map((n) => t(`home.fleetWav${n}`)), tag: t("home.april") },
              ].map((v) => (
                <div key={v.title} className="card-elevated overflow-hidden">
                  <div className="relative h-44 -mx-6 -mt-6 mb-5 md:-mx-8 md:-mt-8">
                    <img src={v.img} alt={v.title} className="w-full h-full object-cover" />
                    {v.tag && <span className="absolute top-4 right-4 pill-green text-[11px]">{v.tag}</span>}
                  </div>
                  <h3 className="text-[16px] font-bold text-drivo-navy mb-1">{v.title}</h3>
                  <p className="text-[12px] text-drivo-text-muted mb-4">{v.sub}</p>
                  <ul className="space-y-2">
                    {v.features.map((f) => (
                      <li key={f} className="flex items-center gap-2 text-[13px] text-drivo-text">
                        <span className="text-drivo-green text-[11px]">●</span>
                        {f}
                      </li>
                    ))}
                  </ul>
                </div>
              ))}
            </div>
          </div>
        </section>
        <section className="section bg-white">
          <div className="container-main">
            <div className="text-center mb-14">
              <span className="pill-green mb-5 inline-flex">{t("home.reviewsPill")}</span>
              <h2 className="text-[32px] md:text-[40px] font-extrabold text-drivo-navy tracking-tight">{t("home.reviewsTitle")}</h2>
            </div>
            <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-5 max-w-6xl mx-auto">
              {[
                { t: t("home.rev1"), n: "Maria K.", r: t("home.role1"), img: "https://i.pravatar.cc/80?img=10" },
                { t: t("home.rev2"), n: "Tomáš R.", r: t("home.role2"), img: "https://i.pravatar.cc/80?img=12" },
                { t: t("home.rev3"), n: "Jana S.", r: t("home.role3"), img: "https://i.pravatar.cc/80?img=20" },
                { t: t("home.rev4"), n: "Peter M.", r: t("home.role4"), img: "https://i.pravatar.cc/80?img=14" },
              ].map((x) => (
                <div key={x.n} className="card-elevated">
                  <div className="flex gap-0.5 mb-3">
                    {[...Array(5)].map((_, j) => (
                      <span key={j} className="text-amber-400 text-[14px]">
                        ★
                      </span>
                    ))}
                  </div>
                  <p className="text-[13px] text-drivo-text leading-relaxed mb-5 italic">&ldquo;{x.t}&rdquo;</p>
                  <div className="flex items-center gap-3 pt-3 border-t border-drivo-border-light">
                    <img src={x.img} alt={x.n} className="w-10 h-10 rounded-full object-cover" />
                    <div>
                      <p className="text-[13px] font-semibold">{x.n}</p>
                      <p className="text-[11px] text-drivo-text-muted">{x.r}</p>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>
        <section className="section bg-drivo-navy overflow-hidden">
          <div className="container-main">
            <div className="grid lg:grid-cols-2 gap-14 items-center">
              <div>
                <span className="pill bg-drivo-amber/20 text-drivo-amber mb-5 inline-flex">{t("home.driversPill")}</span>
                <h2 className="text-[32px] md:text-[40px] font-extrabold text-white tracking-tight mb-5">{t("home.driveTitle")}</h2>
                <p className="text-[16px] text-white/50 mb-8">{t("home.driveLead")}</p>
                <ul className="space-y-3 mb-8">
                  {[1, 2, 3, 4].map((n) => (
                    <li key={n} className="flex items-center gap-3 text-[14px] text-white/70">
                      <span className="w-5 h-5 bg-drivo-green/20 rounded-full flex items-center justify-center shrink-0">
                        <span className="text-drivo-green text-[10px]">✓</span>
                      </span>
                      {t(`home.drive${n}`)}
                    </li>
                  ))}
                </ul>
                <Link href="/car-rental" className="btn-primary">
                  {t("home.rentalCta")}
                </Link>
              </div>
              <div className="relative">
                <img src="https://images.unsplash.com/photo-1449965408869-eaa3f722e40d?w=600&q=80" alt="" className="rounded-3xl shadow-elevated w-full h-[400px] object-cover" />
                <div className="absolute -bottom-6 -left-6 bg-white rounded-2xl shadow-elevated p-5">
                  <div className="text-[24px] font-extrabold text-drivo-navy">€1,200+</div>
                  <div className="text-[12px] text-drivo-text-muted">{t("home.avgEarn")}</div>
                </div>
              </div>
            </div>
          </div>
        </section>
        <section className="section bg-drivo-bg-soft">
          <div className="container-main max-w-3xl">
            <div className="text-center mb-14">
              <span className="pill-navy mb-5 inline-flex">{t("home.faqPill")}</span>
              <h2 className="text-[32px] md:text-[40px] font-extrabold text-drivo-navy tracking-tight">{t("home.faqTitle")}</h2>
            </div>
            <div className="space-y-3">
              {[1, 2, 3, 4, 5, 6].map((n) => (
                <details key={n} className="group bg-white rounded-2xl border border-drivo-border-light overflow-hidden">
                  <summary className="flex items-center justify-between p-5 cursor-pointer list-none">
                    <span className="text-[15px] font-semibold text-drivo-text pr-4">{t(`home.faq${n}q`)}</span>
                    <span className="w-8 h-8 bg-drivo-bg-soft rounded-full flex items-center justify-center text-drivo-text-muted text-[14px] shrink-0 group-open:bg-drivo-green group-open:text-white transition-all group-open:rotate-45">
                      +
                    </span>
                  </summary>
                  <div className="px-5 pb-5">
                    <p className="text-[14px] text-drivo-text-secondary pt-2 border-t border-drivo-border-light">{t(`home.faq${n}a`)}</p>
                  </div>
                </details>
              ))}
            </div>
          </div>
        </section>
        <section className="relative overflow-hidden">
          <div className="absolute inset-0">
            <img src="https://images.unsplash.com/photo-1517245386807-bb43f82c33c4?w=1920&q=80" alt="" className="w-full h-full object-cover" />
            <div className="absolute inset-0 bg-drivo-navy/90" />
          </div>
          <div className="relative container-main py-20 md:py-28 text-center">
            <h2 className="text-[32px] md:text-[48px] font-extrabold text-white tracking-tight mb-5">{t("home.readyTitle")}</h2>
            <p className="text-[16px] text-white/50 mb-10 max-w-md mx-auto">{t("home.readyLead")}</p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <Link href="/book" className="btn-primary text-[16px] px-10">
                {t("nav.book")}
              </Link>
              <a href={WHATSAPP_URL} className="btn-outline border-white/20 text-white hover:bg-white/10">
                {t("common.whatsapp")}
              </a>
            </div>
          </div>
        </section>
      </main>
      <Footer />
      <WhatsAppFloat />
      <CookieBanner />
    </>
  );
}
