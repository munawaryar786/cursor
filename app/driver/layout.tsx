"use client";
import { useEffect, useState } from "react";
import { useRouter, usePathname } from "next/navigation";
import Link from "next/link";
import { useLanguage } from "@/lib/i18n/LanguageContext";
import LanguageSwitcher from "@/components/shared/LanguageSwitcher";

export default function DriverLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const router = useRouter();
  const pathname = usePathname();
  const { t } = useLanguage();
  const [driver, setDriver] = useState<{ id?: string; fullName?: string } | null>(null);
  const [loading, setLoading] = useState(true);
  const [boardCount, setBoardCount] = useState(0);

  useEffect(() => {
    const driverData = localStorage.getItem("drivo-driver");
    if (!driverData && pathname !== "/driver/login") {
      router.push("/driver/login");
    } else if (driverData) {
      setDriver(JSON.parse(driverData));
    }
    setLoading(false);
  }, [pathname, router]);

  useEffect(() => {
    if (!driver?.id || pathname === "/driver/login") return;
    const load = async () => {
      try {
        const res = await fetch(`/api/driver/bookings?driverId=${driver.id}`);
        const data = await res.json();
        setBoardCount(data.scheduledCount || data.scheduledBoard?.length || 0);
      } catch {
        /* ignore */
      }
    };
    load();
    const t = setInterval(load, 8000);
    return () => clearInterval(t);
  }, [driver?.id, pathname]);

  if (pathname === "/driver/login") {
    return <>{children}</>;
  }

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-100">
        <div className="text-center">
          <div className="text-4xl mb-4">🚗</div>
          <p className="text-gray-500">{t("driver.loading")}</p>
        </div>
      </div>
    );
  }

  if (!driver) return null;

  const handleLogout = () => {
    localStorage.removeItem("drivo-driver");
    localStorage.removeItem("drivo-driver-token");
    router.push("/driver/login");
  };

  const isMap = pathname === "/driver/dashboard";

  return (
    <div className="min-h-screen bg-gray-50">
      <header className="fixed top-0 left-0 right-0 z-50 bg-green-800 text-white">
        <div className="flex items-center justify-between h-14 px-4">
          <Link
            href="/driver/dashboard"
            className="flex items-center gap-2 font-bold text-lg"
          >
            <span>🟢</span> DRIVO
            <span className="text-xs bg-white/20 px-2 py-0.5 rounded-full font-normal">
              {t("driver.role")}
            </span>
          </Link>

          <div className="flex items-center gap-3">
            <div className="hidden sm:flex items-center gap-2 bg-white/10 rounded-lg px-3 py-1.5">
              <span className="text-sm">🚗</span>
              <span className="text-sm font-medium">{driver.fullName}</span>
            </div>
            <LanguageSwitcher variant="dark" />
            <button
              type="button"
              onClick={handleLogout}
              className="text-sm bg-white/10 hover:bg-white/20 px-3 py-1.5 rounded-lg transition-colors"
            >
              {t("driver.logout")}
            </button>
          </div>
        </div>
      </header>

      <nav className="fixed bottom-0 left-0 right-0 z-50 bg-white border-t border-gray-200">
        <div className="flex items-center justify-around h-16 max-w-lg mx-auto">
          <Link
            href="/driver/dashboard"
            className={`flex flex-col items-center gap-1 px-3 py-2 ${
              pathname === "/driver/dashboard" ? "text-green-700" : "text-gray-500"
            }`}
          >
            <span className="text-xl">🗺️</span>
            <span className="text-[10px] font-semibold">{t("driver.map")}</span>
          </Link>
          <Link
            href="/driver/jobs"
            className={`relative flex flex-col items-center gap-1 px-3 py-2 ${
              pathname === "/driver/jobs" ? "text-green-700" : "text-gray-500"
            }`}
          >
            <span className="relative text-xl">
              📋
              {boardCount > 0 && (
                <span className="absolute -top-1.5 -right-3 min-w-[16px] h-4 px-1 bg-teal-600 text-white text-[9px] font-bold rounded-full flex items-center justify-center">
                  {boardCount > 9 ? "9+" : boardCount}
                </span>
              )}
            </span>
            <span className="text-[10px] font-semibold">{t("driver.jobs")}</span>
          </Link>
          <Link
            href="/driver/earnings"
            className={`flex flex-col items-center gap-1 px-3 py-2 ${
              pathname === "/driver/earnings" ? "text-green-700" : "text-gray-500"
            }`}
          >
            <span className="text-xl">💶</span>
            <span className="text-[10px] font-semibold">{t("driver.earn")}</span>
          </Link>
          <Link
            href="/driver/profile"
            className={`flex flex-col items-center gap-1 px-3 py-2 ${
              pathname === "/driver/profile" ? "text-green-700" : "text-gray-500"
            }`}
          >
            <span className="text-xl">👤</span>
            <span className="text-[10px] font-semibold">{t("driver.profile")}</span>
          </Link>
        </div>
      </nav>

      <main
        className={
          isMap
            ? "fixed top-14 bottom-16 left-0 right-0 overflow-hidden"
            : "pt-14 pb-16 min-h-screen"
        }
      >
        <div className={isMap ? "h-full" : "p-4 md:p-6 max-w-2xl mx-auto"}>{children}</div>
      </main>
    </div>
  );
}
