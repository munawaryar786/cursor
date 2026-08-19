import type { Metadata } from "next";
import { TaxiView } from "@/components/pages/TranslatedViews";

export const metadata: Metadata = {
  title: "Standard Taxi Bratislava",
  description:
    "Professional, affordable taxi rides across Bratislava. Vetted drivers, clean vehicles, card & cash payment. Book online or WhatsApp in 60 seconds.",
  openGraph: {
    title: "Standard Taxi Bratislava | Drivo",
    description: "City rides across Bratislava with professional vetted drivers. 24/7 service.",
    url: "https://drivo.sk/taxi",
  },
  alternates: { canonical: "/taxi" },
};

export default function TaxiPage() {
  return <TaxiView />;
}
