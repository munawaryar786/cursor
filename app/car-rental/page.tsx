import type { Metadata } from "next";
import { RentalView } from "@/components/pages/TranslatedViews";

export const metadata: Metadata = {
  title: "Taxi & Delivery Car Rental for Drivers | Bratislava",
  description:
    "Rent a taxi or food-delivery vehicle from Drivo on a weekly basis. No large deposit. Well-maintained vehicles. Start earning in Bratislava immediately.",
  keywords: [
    "taxi car rental Bratislava",
    "driver vehicle rental Slovakia",
    "weekly car rental taxi",
    "food delivery car rent",
  ],
  openGraph: {
    title: "Car Rental for Drivers | Drivo Bratislava",
    description: "Weekly vehicle rental for taxi & delivery drivers. Start earning immediately.",
    url: "https://drivo.sk/car-rental",
  },
  alternates: { canonical: "/car-rental" },
};

export default function CarRentalPage() {
  return <RentalView />;
}
