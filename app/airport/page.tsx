import type { Metadata } from "next";
import { AirportView } from "@/components/pages/TranslatedViews";

export const metadata: Metadata = {
  title: "Airport Transfer BTS & Vienna | Bratislava",
  description:
    "Fixed-price airport transfers from Bratislava (BTS) and Vienna (VIE). Flight tracking, Wait & Greet, free waiting 30 min. Book online or WhatsApp.",
  keywords: [
    "airport transfer Bratislava",
    "BTS taxi",
    "Vienna airport taxi",
    "letisko transfer",
    "airport taxi Slovakia",
  ],
  openGraph: {
    title: "Airport Transfers BTS & VIE | Drivo Bratislava",
    description: "Reliable airport transfers to/from Bratislava and Vienna airports. Fixed pricing, flight tracking.",
    url: "https://drivo.sk/airport",
  },
  alternates: { canonical: "/airport" },
};

export default function AirportPage() {
  return <AirportView />;
}
