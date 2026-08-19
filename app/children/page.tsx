import type { Metadata } from "next";
import { ChildrenView } from "@/components/pages/TranslatedViews";

export const metadata: Metadata = {
  title: "Special Needs Children Transport Bratislava",
  description:
    "Safe, gentle transport for children with physical or developmental disabilities in Bratislava. Trained drivers, institution billing available.",
  keywords: [
    "children transport Bratislava",
    "special needs taxi",
    "disability children transport Slovakia",
    "school transport ZTP",
  ],
  openGraph: {
    title: "Special Needs Children Transport | Drivo Bratislava",
    description: "Safe, gentle transport for children with disabilities. Trusted by families and institutions.",
    url: "https://drivo.sk/children",
  },
  alternates: { canonical: "/children" },
};

export default function ChildrenPage() {
  return <ChildrenView />;
}
