import type { Metadata } from "next";
import { SeniorView } from "@/components/pages/TranslatedViews";

export const metadata: Metadata = {
  title: "Taxi for Seniors Bratislava",
  description:
    "Patient, door-to-door taxi service for elderly passengers in Bratislava. Never rushed. Family can book on behalf. Medical ride transport available.",
  keywords: ["senior taxi Bratislava", "taxi pre seniorov", "elderly transport Slovakia", "medical taxi Bratislava"],
  openGraph: {
    title: "Senior Taxi Bratislava | Drivo",
    description: "Patient, door-to-door transport for seniors. Family can book. Medical rides available.",
    url: "https://drivo.sk/seniors",
  },
  alternates: { canonical: "/seniors" },
};

export default function SeniorsPage() {
  return <SeniorView />;
}
