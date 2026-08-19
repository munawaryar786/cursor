import type { Metadata } from "next";
import { FaqView } from "@/components/pages/TranslatedViews";

export const metadata: Metadata = {
  title: "FAQ — Frequently Asked Questions",
  description:
    "Everything you need to know about Drivo. Booking, ZTP/PRM transport, cash payment rules, WAV vehicles, airport transfers and more.",
  alternates: { canonical: "/faq" },
  openGraph: {
    title: "FAQ | Drivo Bratislava",
    description: "Answers to common questions about booking, accessibility, payment, and our services.",
    url: "https://drivo.sk/faq",
  },
};

export default function FAQPage() {
  return <FaqView />;
}
