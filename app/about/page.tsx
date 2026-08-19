import type { Metadata } from "next";
import { AboutView } from "@/components/pages/TranslatedViews";

export const metadata: Metadata = {
  title: "About Drivo — Our Story & Mission",
  description:
    "Drivo s.r.o. is Bratislava's accessibility-first mobility platform. Learn about our mission to provide dignified, professional transport for everyone.",
  alternates: { canonical: "/about" },
  openGraph: {
    title: "About Drivo | Accessible Mobility Bratislava",
    description: "Our mission: dignified, professional transport for everyone in Bratislava.",
    url: "https://drivo.sk/about",
  },
};

export default function AboutPage() {
  return <AboutView />;
}
