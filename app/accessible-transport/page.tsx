import type { Metadata } from "next";
import { AccessibleView } from "@/components/pages/TranslatedViews";

export const metadata: Metadata = {
  title: "Accessible Transport ZTP / PRM Bratislava",
  description:
    "Dignified and patient transport for wheelchair users, ZTP/PRM passengers, elderly, and special-needs individuals in Bratislava. Trained drivers, boarding assistance.",
  keywords: ["ZTP taxi", "PRM transport", "wheelchair taxi Bratislava", "accessible transport Slovakia", "ZTP preprava"],
  openGraph: {
    title: "Accessible Transport ZTP/PRM | Drivo Bratislava",
    description: "Professional accessible transport for wheelchair users and ZTP/PRM passengers in Bratislava.",
    url: "https://drivo.sk/accessible-transport",
  },
  alternates: { canonical: "/accessible-transport" },
};

export default function AccessibleTransportPage() {
  return <AccessibleView />;
}
