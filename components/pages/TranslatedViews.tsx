"use client";
import Link from "next/link";
import Header from "@/components/layout/Header";
import Footer from "@/components/layout/Footer";
import WhatsAppFloat from "@/components/layout/WhatsAppFloat";
import { useLanguage } from "@/lib/i18n/LanguageContext";
import { WHATSAPP_URL } from "@/lib/constants";

function Shell({ children }: { children: React.ReactNode }) {
  return (
    <>
      <Header />
      <main>{children}</main>
      <Footer />
      <WhatsAppFloat />
    </>
  );
}

export function TaxiView() {
  const { t } = useLanguage();
  return (
    <Shell>
      <section className="relative bg-drivo-navy pt-28 pb-16 overflow-hidden">
        <div className="relative container-main">
          <span className="pill-green mb-4 inline-flex">{t("taxi.badge")}</span>
          <h1 className="text-[36px] md:text-[48px] font-extrabold text-white tracking-tight mb-4">{t("taxi.h1")}</h1>
          <p className="text-[17px] text-white/60 max-w-lg mb-8">{t("taxi.lead")}</p>
          <div className="flex gap-4">
            <Link href="/book" className="btn-primary">{t("nav.book")}</Link>
            <a href={WHATSAPP_URL} className="btn-outline border-white/20 text-white hover:bg-white/10">{t("common.whatsapp")}</a>
          </div>
        </div>
      </section>
      <section className="section bg-white">
        <div className="container-main">
          <h2 className="text-[28px] font-extrabold text-drivo-navy mb-5">{t("taxi.why")}</h2>
          <div className="grid md:grid-cols-2 gap-4">
            {[1, 2, 3, 4, 5, 6].map((n) => (
              <div key={n} className="p-4 rounded-2xl bg-drivo-bg-soft">
                <p className="text-[14px] font-semibold text-drivo-text">{t(`taxi.f${n}t`)}</p>
                <p className="text-[12px] text-drivo-text-muted">{t(`taxi.f${n}d`)}</p>
              </div>
            ))}
          </div>
        </div>
      </section>
      <section className="bg-drivo-navy py-16">
        <div className="container-main text-center">
          <h2 className="text-[28px] font-bold text-white mb-4">{t("taxi.ready")}</h2>
          <p className="text-white/50 mb-8">{t("taxi.readySub")}</p>
          <Link href="/book" className="btn-primary">{t("common.bookNow")}</Link>
        </div>
      </section>
    </Shell>
  );
}

export function SeniorView() {
  const { t } = useLanguage();
  return (
    <Shell>
      <section className="relative bg-drivo-navy pt-28 pb-16">
        <div className="relative container-main">
          <span className="pill-green mb-4 inline-flex">{t("senior.badge")}</span>
          <h1 className="text-[36px] md:text-[48px] font-extrabold text-white mb-4">{t("senior.h1")}</h1>
          <p className="text-[17px] text-white/60 max-w-lg mb-8">{t("senior.lead")}</p>
          <Link href="/book?service=senior" className="btn-primary">{t("senior.cta")}</Link>
        </div>
      </section>
      <section className="section bg-white">
        <div className="container-main grid md:grid-cols-3 gap-6">
          {[1, 2, 3, 4, 5, 6].map((n) => (
            <div key={n} className="card-elevated text-center">
              <h3 className="text-[16px] font-bold text-drivo-navy mb-2">{t(`senior.f${n}t`)}</h3>
              <p className="text-[13px] text-drivo-text-secondary">{t(`senior.f${n}d`)}</p>
            </div>
          ))}
        </div>
      </section>
      <section className="bg-drivo-navy py-16">
        <div className="container-main text-center">
          <h2 className="text-[28px] font-bold text-white mb-6">{t("senior.ready")}</h2>
          <Link href="/book?service=senior" className="btn-primary">{t("common.bookNow")}</Link>
        </div>
      </section>
    </Shell>
  );
}

export function ChildrenView() {
  const { t } = useLanguage();
  return (
    <Shell>
      <section className="relative bg-gradient-to-br from-pink-900 to-drivo-navy pt-28 pb-16">
        <div className="relative container-main">
          <span className="pill bg-pink-200 text-pink-700 mb-4 inline-flex">{t("children.badge")}</span>
          <h1 className="text-[36px] md:text-[48px] font-extrabold text-white mb-4">
            {t("children.h1")}
            <br />
            <span className="text-pink-300">{t("children.h1b")}</span>
          </h1>
          <p className="text-[17px] text-white/60 max-w-lg mb-8">{t("children.lead")}</p>
          <Link href="/book?service=children" className="btn-primary">{t("nav.book")}</Link>
        </div>
      </section>
      <section className="section bg-white">
        <div className="container-main space-y-4 max-w-2xl">
          {[1, 2, 3, 4, 5].map((n) => (
            <div key={n} className="p-4 bg-pink-50 rounded-2xl">
              <p className="text-[14px] font-semibold">{t(`children.f${n}t`)}</p>
              <p className="text-[12px] text-drivo-text-muted">{t(`children.f${n}d`)}</p>
            </div>
          ))}
        </div>
      </section>
    </Shell>
  );
}

export function AirportView() {
  const { t } = useLanguage();
  return (
    <Shell>
      <section className="relative bg-drivo-navy pt-28 pb-16">
        <div className="relative container-main">
          <span className="pill-green mb-4 inline-flex">{t("airport.badge")}</span>
          <h1 className="text-[36px] md:text-[48px] font-extrabold text-white mb-4">{t("airport.h1")}</h1>
          <p className="text-[17px] text-white/60 max-w-lg mb-8">{t("airport.lead")}</p>
          <Link href="/book?service=airport" className="btn-primary">{t("airport.cta")}</Link>
        </div>
      </section>
      <section className="section bg-white">
        <div className="container-main">
          <div className="grid md:grid-cols-2 gap-8 mb-12">
            <div className="card-elevated">
              <h3 className="text-[18px] font-bold text-drivo-navy mb-2">{t("airport.bts")}</h3>
              <p className="text-[13px] text-drivo-text-muted mb-4">
                {t("airport.btsDist")} · {t("airport.btsTime")}
              </p>
              <p className="text-[24px] font-extrabold text-drivo-green">{t("airport.btsPrice")}</p>
            </div>
            <div className="card-elevated">
              <h3 className="text-[18px] font-bold text-drivo-navy mb-2">{t("airport.vie")}</h3>
              <p className="text-[13px] text-drivo-text-muted mb-4">
                {t("airport.vieDist")} · {t("airport.vieTime")}
              </p>
              <p className="text-[24px] font-extrabold text-drivo-green">{t("airport.viePrice")}</p>
            </div>
          </div>
          <div className="grid md:grid-cols-3 gap-6">
            {[1, 2, 3, 4, 5, 6].map((n) => (
              <div key={n} className="card text-center">
                <h3 className="text-[15px] font-bold text-drivo-navy mb-1">{t(`airport.f${n}t`)}</h3>
                <p className="text-[12px] text-drivo-text-muted">{t(`airport.f${n}d`)}</p>
              </div>
            ))}
          </div>
        </div>
      </section>
      <section className="bg-drivo-navy py-16">
        <div className="container-main text-center">
          <h2 className="text-[28px] font-bold text-white mb-6">{t("airport.ready")}</h2>
          <Link href="/book?service=airport" className="btn-primary">{t("airport.cta")}</Link>
        </div>
      </section>
    </Shell>
  );
}

export function AccessibleView() {
  const { t } = useLanguage();
  return (
    <Shell>
      <section className="relative bg-gradient-to-br from-purple-900 to-drivo-navy pt-28 pb-16">
        <div className="relative container-main">
          <span className="pill-purple mb-4 inline-flex">{t("acc.badge")}</span>
          <h1 className="text-[36px] md:text-[48px] font-extrabold text-white mb-4">
            {t("acc.h1")}
            <br />
            <span className="text-purple-300">{t("acc.h1b")}</span>
          </h1>
          <p className="text-[17px] text-white/60 max-w-lg mb-8">{t("acc.lead")}</p>
          <div className="flex gap-4">
            <Link href="/book?service=accessible" className="btn-primary">{t("acc.cta")}</Link>
            <a href={WHATSAPP_URL} className="btn-outline border-white/20 text-white hover:bg-white/10">{t("acc.ask")}</a>
          </div>
        </div>
      </section>
      <section className="section bg-white">
        <div className="container-main grid lg:grid-cols-2 gap-10">
          <div>
            <h2 className="text-[28px] font-extrabold text-drivo-navy mb-5">{t("acc.what")}</h2>
            <p className="text-[15px] text-drivo-text-secondary mb-4">{t("acc.whatP1")}</p>
            <p className="text-[15px] text-drivo-text-secondary mb-8">{t("acc.whatP2")}</p>
            <div className="space-y-3">
              {[1, 2, 3, 4, 5].map((n) => (
                <div key={n} className="p-4 bg-drivo-purple-light/20 rounded-2xl">
                  <p className="text-[14px] font-semibold">{t(`acc.f${n}t`)}</p>
                  <p className="text-[12px] text-drivo-text-muted">{t(`acc.f${n}d`)}</p>
                </div>
              ))}
            </div>
          </div>
          <div className="card">
            <h3 className="text-[18px] font-bold text-drivo-navy mb-4">{t("acc.promise")}</h3>
            <ul className="space-y-2 mb-6">
              {[1, 2, 3, 4, 5, 6].map((n) => (
                <li key={n} className="text-[13px] text-drivo-text">✓ {t(`acc.p${n}`)}</li>
              ))}
            </ul>
            <h4 className="text-[15px] font-bold mb-2">{t("acc.whoPay")}</h4>
            {[1, 2, 3, 4, 5].map((n) => (
              <p key={n} className="text-[13px] text-drivo-text">{t(`acc.w${n}`)}</p>
            ))}
          </div>
        </div>
      </section>
      <section className="bg-purple-800 py-16">
        <div className="container-main text-center">
          <h2 className="text-[28px] font-bold text-white mb-4">{t("acc.ready")}</h2>
          <p className="text-white/60 mb-8">{t("acc.readySub")}</p>
          <Link href="/book?service=accessible" className="btn-primary">{t("acc.cta")}</Link>
        </div>
      </section>
    </Shell>
  );
}

export function RentalView() {
  const { t } = useLanguage();
  return (
    <Shell>
      <section className="relative bg-drivo-navy pt-28 pb-16">
        <div className="relative container-main">
          <span className="pill-amber mb-4 inline-flex">{t("rental.badge")}</span>
          <h1 className="text-[36px] md:text-[48px] font-extrabold text-white mb-4">
            {t("rental.h1")}
            <br />
            <span className="text-drivo-green">{t("rental.h1b")}</span>
          </h1>
          <p className="text-[17px] text-white/60 max-w-lg mb-8">{t("rental.lead")}</p>
          <a href="https://wa.me/421908467335?text=I%20want%20to%20rent%20a%20vehicle" className="btn-primary">
            {t("rental.cta")}
          </a>
        </div>
      </section>
      <section className="section bg-white">
        <div className="container-main grid md:grid-cols-3 gap-6">
          {[1, 2, 3].map((n) => (
            <div key={n} className="card-elevated">
              <h3 className="text-[18px] font-bold text-drivo-navy mb-1">{t(`rental.v${n}`)}</h3>
              <p className="text-[22px] font-extrabold text-drivo-green mb-4">{t(`rental.p${n}`)}</p>
              <ul className="space-y-2">
                {[1, 2, 3, 4].map((f) => (
                  <li key={f} className="text-[13px] text-drivo-text">● {t(`rental.v${n}f${f}`)}</li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </section>
    </Shell>
  );
}

export function AboutView() {
  const { t } = useLanguage();
  return (
    <Shell>
      <section className="bg-drivo-navy pt-28 pb-16">
        <div className="container-main">
          <h1 className="text-[36px] font-extrabold text-white mb-4">{t("about.h1")}</h1>
          <p className="text-[17px] text-white/60 max-w-2xl">{t("about.lead")}</p>
        </div>
      </section>
      <section className="section bg-white">
        <div className="container-main max-w-2xl">
          <h2 className="text-[28px] font-extrabold text-drivo-navy mb-5">{t("about.mission")}</h2>
          <p className="text-[15px] text-drivo-text-secondary mb-6">{t("about.missionP")}</p>
          <div className="space-y-3">
            {[1, 2, 3, 4, 5].map((n) => (
              <div key={n} className="text-[14px] text-drivo-text">✓ {t(`about.m${n}`)}</div>
            ))}
          </div>
        </div>
      </section>
      <section className="bg-drivo-bg-soft py-16">
        <div className="container-main grid grid-cols-2 md:grid-cols-4 gap-8 text-center">
          {[
            ["2,400+", t("about.rides")],
            ["50+", t("about.drivers")],
            ["4.9★", t("about.rating")],
            ["6", t("about.types")],
          ].map(([v, l]) => (
            <div key={l}>
              <div className="text-[28px] font-extrabold text-drivo-navy">{v}</div>
              <div className="text-[13px] text-drivo-text-muted">{l}</div>
            </div>
          ))}
        </div>
      </section>
      <section className="bg-drivo-navy py-16">
        <div className="container-main text-center">
          <h2 className="text-[28px] font-bold text-white mb-6">{t("about.join")}</h2>
          <Link href="/book" className="btn-primary">{t("nav.book")}</Link>
        </div>
      </section>
    </Shell>
  );
}

export function FaqView() {
  const { t } = useLanguage();
  return (
    <Shell>
      <section className="bg-drivo-navy pt-28 pb-12">
        <div className="container-main">
          <h1 className="text-[36px] font-extrabold text-white mb-2">{t("faq.h1")}</h1>
          <p className="text-white/50">{t("faq.sub")}</p>
        </div>
      </section>
      <section className="section bg-drivo-bg-soft">
        <div className="container-main max-w-3xl space-y-3">
          {[1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map((n) => (
            <details key={n} className="group bg-white rounded-2xl border border-drivo-border-light overflow-hidden">
              <summary className="flex items-center justify-between p-5 cursor-pointer list-none">
                <span className="text-[15px] font-semibold pr-4">{t(`faq.q${n}`)}</span>
                <span className="w-8 h-8 bg-drivo-bg-soft rounded-full flex items-center justify-center group-open:rotate-45">+</span>
              </summary>
              <div className="px-5 pb-5">
                <p className="text-[14px] text-drivo-text-secondary pt-2 border-t">{t(`faq.a${n}`)}</p>
              </div>
            </details>
          ))}
        </div>
      </section>
    </Shell>
  );
}

export function ContactView() {
  const { t } = useLanguage();
  return (
    <Shell>
      <section className="bg-drivo-navy pt-28 pb-12">
        <div className="container-main">
          <h1 className="text-[36px] font-extrabold text-white mb-2">{t("contact.h1")}</h1>
          <p className="text-white/50">{t("contact.sub")}</p>
        </div>
      </section>
      <section className="section bg-white">
        <div className="container-main grid md:grid-cols-2 gap-12">
          <div>
            <h2 className="text-[24px] font-bold text-drivo-navy mb-6">{t("contact.get")}</h2>
            <div className="space-y-4">
              <p className="p-4 bg-drivo-bg-soft rounded-2xl"><strong>{t("contact.address")}</strong><br />{t("footer.bratislava")}</p>
              <p className="p-4 bg-drivo-bg-soft rounded-2xl"><strong>{t("contact.phone")}</strong><br />+421 908 467 335</p>
              <p className="p-4 bg-drivo-bg-soft rounded-2xl"><strong>{t("contact.email")}</strong><br />info@drivo.sk</p>
              <p className="p-4 bg-drivo-bg-soft rounded-2xl"><strong>{t("contact.hours")}</strong><br />{t("contact.hoursD")}</p>
            </div>
          </div>
          <form className="card space-y-4" onSubmit={(e) => e.preventDefault()}>
            <h3 className="text-[18px] font-bold">{t("contact.send")}</h3>
            <input className="input" placeholder={t("contact.namePh")} required />
            <input className="input" type="email" placeholder="email@example.com" required />
            <select className="input">
              {[1, 2, 3, 4, 5].map((n) => (
                <option key={n}>{t(`contact.s${n}`)}</option>
              ))}
            </select>
            <textarea className="input resize-none" rows={4} placeholder={t("contact.msgPh")} required />
            <button className="btn-primary w-full" type="submit">{t("contact.submit")}</button>
          </form>
        </div>
      </section>
    </Shell>
  );
}

export function TermsView() {
  const { t } = useLanguage();
  return (
    <Shell>
      <section className="bg-drivo-navy pt-28 pb-12">
        <div className="container-main">
          <h1 className="text-[36px] font-extrabold text-white">{t("terms.h1")}</h1>
          <p className="text-white/50 mt-2">{t("terms.updated")}</p>
        </div>
      </section>
      <section className="section bg-white">
        <div className="container-main max-w-3xl space-y-8">
          {[1, 2, 3, 4, 5, 6].map((n) => (
            <div key={n}>
              <h2 className="text-[20px] font-bold text-drivo-navy mb-3">{t(`terms.t${n}`)}</h2>
              <p className="text-[14px] text-drivo-text-secondary">{t(`terms.b${n}`)}</p>
            </div>
          ))}
        </div>
      </section>
    </Shell>
  );
}

export function PrivacyView() {
  const { t } = useLanguage();
  return (
    <Shell>
      <section className="bg-drivo-navy pt-28 pb-12">
        <div className="container-main">
          <h1 className="text-[36px] font-extrabold text-white">{t("privacy.h1")}</h1>
          <p className="text-white/50 mt-2">{t("privacy.updated")}</p>
        </div>
      </section>
      <section className="section bg-white">
        <div className="container-main max-w-3xl space-y-8">
          <div className="p-6 bg-drivo-purple-light/30 rounded-2xl">
            <h2 className="text-[18px] font-bold text-drivo-navy mb-3">{t("privacy.commit")}</h2>
            <p className="text-[14px] text-drivo-text-secondary">{t("privacy.commitP")}</p>
          </div>
          {[1, 2, 3, 4, 5, 6, 7, 8].map((n) => (
            <div key={n}>
              <h2 className="text-[20px] font-bold text-drivo-navy mb-3">{t(`privacy.t${n}`)}</h2>
              <p className="text-[14px] text-drivo-text-secondary leading-relaxed">{t(`privacy.b${n}`)}</p>
            </div>
          ))}
        </div>
      </section>
    </Shell>
  );
}
