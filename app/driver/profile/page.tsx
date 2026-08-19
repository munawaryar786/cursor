"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { useLanguage } from "@/lib/i18n/LanguageContext";

export default function DriverProfilePage() {
  const router = useRouter();
  const { t } = useLanguage();
  const [driver, setDriver] = useState<{
    fullName?: string;
    phone?: string;
    email?: string;
    vehicleType?: string;
    vehiclePlate?: string;
    status?: string;
    id?: string;
  } | null>(null);
  const [payout, setPayout] = useState<number | null>(null);

  useEffect(() => {
    const raw = localStorage.getItem("drivo-driver");
    if (!raw) {
      router.push("/driver/login");
      return;
    }
    const parsed = JSON.parse(raw);
    setDriver(parsed);
    if (parsed.id) {
      fetch(`/api/driver/earnings?driverId=${parsed.id}`)
        .then((r) => r.json())
        .then((d) => setPayout(d.total?.driverPayout ?? null))
        .catch(() => {});
    }
  }, [router]);

  if (!driver) return null;

  return (
    <div>
      <h1 className="text-xl font-bold text-gray-900 mb-4">{t("driver.profileTitle")}</h1>
      <div className="bg-white border border-gray-200 rounded-2xl p-5 space-y-3 text-sm">
        <div className="flex justify-between">
          <span className="text-gray-500">{t("driver.name")}</span>
          <span className="font-medium">{driver.fullName}</span>
        </div>
        <div className="flex justify-between">
          <span className="text-gray-500">{t("driver.phone")}</span>
          <span className="font-medium">{driver.phone || "—"}</span>
        </div>
        <div className="flex justify-between">
          <span className="text-gray-500">{t("auth.email")}</span>
          <span className="font-medium">{driver.email || t("driver.emailNeed")}</span>
        </div>
        <div className="flex justify-between">
          <span className="text-gray-500">{t("driver.vehicle")}</span>
          <span className="font-medium">{driver.vehicleType || "—"}</span>
        </div>
        <div className="flex justify-between">
          <span className="text-gray-500">{t("driver.plate")}</span>
          <span className="font-medium">{driver.vehiclePlate || "—"}</span>
        </div>
        {payout != null && (
          <div className="flex justify-between pt-2 border-t">
            <span className="text-gray-500">{t("driver.totalEarn")}</span>
            <span className="font-bold text-green-800">€{payout.toFixed(2)}</span>
          </div>
        )}
      </div>
      <Link href="/driver/earnings" className="mt-4 block text-center text-sm text-green-700 font-semibold">
        {t("driver.openEarn")}
      </Link>
      <Link href="/driver/dashboard" className="mt-2 block text-center text-sm text-gray-500">
        {t("driver.backMap")}
      </Link>
    </div>
  );
}
