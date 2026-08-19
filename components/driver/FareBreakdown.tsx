import { splitFare } from "@/lib/pricing";
import { useLanguage } from "@/lib/i18n/LanguageContext";

export default function FareBreakdown({
  estimatedPrice,
  platformFee,
  driverPayout,
}: {
  estimatedPrice?: number | null;
  platformFee?: number | null;
  driverPayout?: number | null;
}) {
  const { t } = useLanguage();
  const split =
    platformFee != null && driverPayout != null
      ? {
          fareTotal: Math.round(((estimatedPrice ?? platformFee + driverPayout) as number) * 100) / 100,
          platformFee,
          driverPayout,
        }
      : splitFare(estimatedPrice || 0);

  if (!split.fareTotal) return null;

  return (
    <div className="rounded-xl bg-emerald-50 border border-emerald-100 p-3 text-xs space-y-1">
      <div className="flex justify-between text-gray-700">
        <span>{t("driver.fare")}</span>
        <span className="font-semibold">€{split.fareTotal.toFixed(2)}</span>
      </div>
      <div className="flex justify-between text-gray-600">
        <span>{t("driver.drivoCut")}</span>
        <span>€{split.platformFee.toFixed(2)}</span>
      </div>
      <div className="flex justify-between text-emerald-800 font-bold">
        <span>{t("driver.yourCut")}</span>
        <span>€{split.driverPayout.toFixed(2)}</span>
      </div>
    </div>
  );
}
