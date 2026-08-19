"use client";
import { Suspense } from "react";
import Link from "next/link";
import Header from "@/components/layout/Header";
import Footer from "@/components/layout/Footer";
import WhatsAppFloat from "@/components/layout/WhatsAppFloat";
import BookingForm from "@/components/booking/BookingForm";
import { useLanguage } from "@/lib/i18n/LanguageContext";

export default function BookPage() {
  const { t } = useLanguage();
  return (
    <>
      <Header />
      <main className="bg-drivo-bg-soft min-h-screen">
        <div className="bg-drivo-navy pt-24 pb-8">
          <div className="container-main max-w-2xl">
            <div className="flex items-center gap-2 text-[12px] text-white/40 mb-3">
              <Link href="/" className="hover:text-white">
                {t("book.crumbHome")}
              </Link>
              <span>/</span>
              <span className="text-white/70">{t("book.crumb")}</span>
            </div>
            <h1 className="text-[26px] font-extrabold text-white">{t("book.title")}</h1>
            <p className="text-[13px] text-white/50 mt-1">{t("book.sub")}</p>
          </div>
        </div>
        <Suspense fallback={<div className="container-main py-10 text-sm text-drivo-text-muted">{t("book.loading")}</div>}>
          <div className="container-main py-6 max-w-2xl">
            <BookingForm />
          </div>
        </Suspense>
      </main>
      <Footer />
      <WhatsAppFloat />
    </>
  );
}
