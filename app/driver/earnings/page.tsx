"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import FareBreakdown from "@/components/driver/FareBreakdown";
import { useLanguage } from "@/lib/i18n/LanguageContext";

type Period = {
  trips: number;
  fareTotal: number;
  platformFee: number;
  driverPayout: number;
};

type Row = {
  id: string;
  bookingRef: string;
  scheduledDate: string;
  scheduledTime: string;
  pickupAddress: string;
  dropoffAddress: string;
  paymentMethod: string;
  fareTotal: number;
  platformFee: number;
  driverPayout: number;
};

function PeriodCard({
  label,
  period,
  highlight,
}: {
  label: string;
  period: Period;
  highlight?: boolean;
}) {
  return (
    <div
      className={`rounded-2xl border p-4 ${
        highlight ? "bg-green-800 text-white border-green-800" : "bg-white border-gray-200"
      }`}
    >
      <p className={`text-xs font-semibold uppercase ${highlight ? "text-green-100" : "text-gray-500"}`}>
        {label}
      </p>
      <p className="text-2xl font-bold mt-1">€{period.driverPayout.toFixed(2)}</p>
      <p className={`text-xs mt-1 ${highlight ? "text-green-100" : "text-gray-500"}`}>
        {period.trips} · €{period.fareTotal.toFixed(2)}
      </p>
      <p className={`text-xs ${highlight ? "text-green-200" : "text-gray-400"}`}>
        Drivo €{period.platformFee.toFixed(2)}
      </p>
    </div>
  );
}

export default function DriverEarningsPage() {
  const router = useRouter();
  const { t } = useLanguage();
  const [data, setData] = useState<{
    today: Period;
    week: Period;
    month: Period;
    total: Period;
    recent: Row[];
  } | null>(null);

  useEffect(() => {
    const raw = localStorage.getItem("drivo-driver");
    if (!raw) {
      router.push("/driver/login");
      return;
    }
    const id = JSON.parse(raw).id as string;
    fetch(`/api/driver/earnings?driverId=${id}`)
      .then((r) => r.json())
      .then(setData)
      .catch(() => {});
  }, [router]);

  if (!data) {
    return <p className="text-sm text-gray-500">{t("driver.loading")}</p>;
  }

  return (
    <div>
      <h1 className="text-xl font-bold text-gray-900 mb-1">{t("driver.earnTitle")}</h1>
      <p className="text-sm text-gray-500 mb-4">{t("driver.earnHint")}</p>

      <div className="grid grid-cols-2 gap-3 mb-6">
        <PeriodCard label={t("driver.today")} period={data.today} highlight />
        <PeriodCard label={t("driver.week")} period={data.week} />
        <PeriodCard label={t("driver.month")} period={data.month} />
        <PeriodCard label={t("driver.total")} period={data.total} />
      </div>

      <h2 className="text-sm font-bold text-gray-700 mb-2">{t("driver.recentRides")}</h2>
      <div className="space-y-3">
        {data.recent.length === 0 && (
          <p className="text-sm text-gray-500">{t("driver.noRecent")}</p>
        )}
        {data.recent.map((b) => (
          <div key={b.id} className="bg-white border border-gray-200 rounded-2xl p-4">
            <div className="flex justify-between text-xs text-gray-400 mb-1">
              <span className="font-mono">{b.bookingRef}</span>
              <span>
                {b.scheduledDate} {b.scheduledTime}
              </span>
            </div>
            <p className="text-sm font-medium text-gray-900 truncate">{b.pickupAddress}</p>
            <p className="text-xs text-gray-500 truncate">→ {b.dropoffAddress}</p>
            <div className="mt-3">
              <FareBreakdown
                estimatedPrice={b.fareTotal}
                platformFee={b.platformFee}
                driverPayout={b.driverPayout}
              />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
