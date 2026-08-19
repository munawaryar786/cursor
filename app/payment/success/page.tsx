"use client";
import { useEffect, useState, Suspense } from 'react';
import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import { useLanguage } from "@/lib/i18n/LanguageContext";

function PaymentSuccessContent() {
  const { t } = useLanguage();
  const searchParams = useSearchParams();
  const sessionId = searchParams.get('session_id');
  const [verifying, setVerifying] = useState(true);
  const [verified, setVerified] = useState(false);

  useEffect(() => {
    if (!sessionId) {
      setVerifying(false);
      return;
    }

    // Verify payment with backend
    const verifyPayment = async () => {
      try {
        const res = await fetch('/api/payments/verify', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ sessionId }),
        });

        const data = await res.json();

        if (data.success && data.paymentStatus === 'paid') {
          setVerified(true);
        } else {
          console.warn('Payment not yet confirmed');
        }
      } catch (error) {
        console.error('Payment verification error:', error);
      } finally {
        setVerifying(false);
      }
    };

    verifyPayment();
  }, [sessionId]);

  return (
    <div className="min-h-screen bg-drivo-bg-soft flex items-center justify-center p-4">
      <div className="bg-white rounded-3xl shadow-elevated p-8 md:p-12 max-w-md w-full text-center">
        <div className="w-20 h-20 bg-drivo-green/10 rounded-full flex items-center justify-center mx-auto mb-6">
          <span className="text-5xl">✅</span>
        </div>

        <h1 className="text-[28px] font-extrabold text-drivo-navy mb-3">
          {t("pay.success")}
        </h1>

        <p className="text-[16px] text-drivo-text-secondary mb-8">
          {t("pay.thanks")}
        </p>

        <div className="bg-drivo-bg-soft rounded-2xl p-4 mb-8">
          <p className="text-[14px] text-drivo-text-secondary">
            💬 {t("pay.whatsappSoon")}
          </p>
        </div>

        <div className="space-y-3">
          <Link
            href="/"
            className="btn-primary w-full inline-block"
          >
            {t("pay.home")}
          </Link>

          <Link
            href="/book"
            className="btn-outline w-full inline-block"
          >
            {t("pay.bookAnother")}
          </Link>
        </div>

        {sessionId && (
          <p className="text-[12px] text-drivo-text-muted mt-6">
            {t("pay.session")}: {sessionId}
          </p>
        )}
      </div>
    </div>
  );
}

export default function PaymentSuccessPage() {
  const { t } = useLanguage();
  return (
    <Suspense fallback={
      <div className="min-h-screen bg-drivo-bg-soft flex items-center justify-center">
        <div className="text-drivo-text-secondary">{t("pay.loading")}</div>
      </div>
    }>
      <PaymentSuccessContent />
    </Suspense>
  );
}
