import type { Metadata } from "next";
import { ContactView } from "@/components/pages/TranslatedViews";

export const metadata: Metadata = {
  title: "Contact Us — 24/7 Support",
  description: "Contact Drivo Bratislava 24/7. Call, WhatsApp or email us. Phone: +421 908 467 335 | info@drivo.sk",
  alternates: { canonical: "/contact" },
  openGraph: {
    title: "Contact Drivo | Bratislava Mobility",
    description: "24/7 contact. Phone: +421 908 467 335. WhatsApp & email available.",
    url: "https://drivo.sk/contact",
  },
};

export default function ContactPage() {
  return <ContactView />;
}
