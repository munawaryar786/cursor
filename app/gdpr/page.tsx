"use client";
import { useState } from 'react';
import Header from '@/components/layout/Header';
import Footer from '@/components/layout/Footer';
import { useLanguage } from "@/lib/i18n/LanguageContext";

export default function GDPRPage() {
  const { t } = useLanguage();
  const [activeTab, setActiveTab] = useState<'export' | 'delete'>('export');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<{ success: boolean; message: string; data?: any; deleted?: { bookings: number; contactMessages: number; rentalInquiries: number } } | null>(null);
  const [deleteConfirmed, setDeleteConfirmed] = useState(false);

  const handleExport = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setResult(null);

    try {
      const res = await fetch('/api/gdpr/export', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: email || null, phone: phone || null }),
      });

      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.error || 'Export failed');
      }

      setResult({ success: true, message: data.message, data: data.data });
    } catch (error: any) {
      setResult({ success: false, message: error.message });
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setResult(null);

    try {
      const res = await fetch('/api/gdpr/delete', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          email: email || null,
          phone: phone || null,
          confirmation: deleteConfirmed,
        }),
      });

      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.error || 'Deletion failed');
      }

      setResult({ success: true, message: data.message });
      setEmail('');
      setPhone('');
      setDeleteConfirmed(false);
    } catch (error: any) {
      setResult({ success: false, message: error.message });
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      <Header />
      <main>
        {/* Hero */}
        <section className="bg-drivo-navy pt-28 pb-12">
          <div className="container-main">
            <h1 className="text-[36px] font-extrabold text-white">{t("gdpr.h1")}</h1>
            <p className="text-white/50 mt-2">{t("gdpr.sub")}</p>
          </div>
        </section>

        {/* Content */}
        <section className="section bg-white">
          <div className="container-main max-w-4xl">
            {/* Your Rights Overview */}
            <div className="mb-10 p-6 bg-drivo-purple-light/30 rounded-3xl border border-drivo-purple/20">
              <h2 className="text-[22px] font-bold text-drivo-navy mb-4">🛡️ {t("gdpr.rightsTitle")}</h2>
              <div className="grid md:grid-cols-2 gap-4 text-[14px]">
                <div className="p-4 bg-white rounded-2xl">
                  <h3 className="font-bold text-drivo-navy mb-2">{t("gdpr.accessT")}</h3>
                  <p className="text-drivo-text-secondary">{t("gdpr.accessD")}</p>
                </div>
                <div className="p-4 bg-white rounded-2xl">
                  <h3 className="font-bold text-drivo-navy mb-2">{t("gdpr.rectT")}</h3>
                  <p className="text-drivo-text-secondary">{t("gdpr.rectD")}</p>
                </div>
                <div className="p-4 bg-white rounded-2xl">
                  <h3 className="font-bold text-drivo-navy mb-2">{t("gdpr.eraseT")}</h3>
                  <p className="text-drivo-text-secondary">{t("gdpr.eraseD")}</p>
                </div>
                <div className="p-4 bg-white rounded-2xl">
                  <h3 className="font-bold text-drivo-navy mb-2">{t("gdpr.portT")}</h3>
                  <p className="text-drivo-text-secondary">{t("gdpr.portD")}</p>
                </div>
              </div>
            </div>

            {/* Tab Navigation */}
            <div className="flex gap-3 mb-6">
              <button
                onClick={() => { setActiveTab('export'); setResult(null); }}
                className={`flex-1 py-3 px-6 rounded-2xl font-semibold text-[15px] transition-all ${
                  activeTab === 'export'
                    ? 'bg-drivo-green text-white'
                    : 'bg-gray-100 text-drivo-text hover:bg-gray-200'
                }`}
              >
                📥 {t("gdpr.export")}
              </button>
              <button
                onClick={() => { setActiveTab('delete'); setResult(null); }}
                className={`flex-1 py-3 px-6 rounded-2xl font-semibold text-[15px] transition-all ${
                  activeTab === 'delete'
                    ? 'bg-drivo-red text-white'
                    : 'bg-gray-100 text-drivo-text hover:bg-gray-200'
                }`}
              >
                🗑️ {t("gdpr.delete")}
              </button>
            </div>

            {/* Export Form */}
            {activeTab === 'export' && (
              <form onSubmit={handleExport} className="card">
                <h3 className="text-[20px] font-bold text-drivo-navy mb-4">{t("gdpr.exportTitle")}</h3>
                <p className="text-[14px] text-drivo-text-secondary mb-6">
                  {t("gdpr.exportBody")}
                </p>

                <div className="space-y-4 mb-6">
                  <div>
                    <label className="text-[13px] font-semibold text-drivo-text-secondary mb-1.5 block">📧 {t("gdpr.email")}</label>
                    <input
                      type="email"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="your@email.com"
                      className="input"
                    />
                  </div>
                  <div>
                    <label className="text-[13px] font-semibold text-drivo-text-secondary mb-1.5 block">📱 {t("gdpr.phone")}</label>
                    <input
                      type="tel"
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      placeholder="+421 XXX XXX XXX"
                      className="input"
                    />
                  </div>
                </div>

                <button type="submit" className="btn-primary w-full" disabled={loading || (!email && !phone)}>
                  {loading ? t("gdpr.exporting") : t("gdpr.submitExport")}
                </button>

                {result && (
                  <div className={`mt-6 p-5 rounded-2xl ${result.success ? 'bg-drivo-green-light border border-drivo-green/20' : 'bg-drivo-red-light border border-red-300'}`}>
                    <p className={`font-semibold ${result.success ? 'text-drivo-green-dark' : 'text-red-700'}`}>
                      {result.success ? '✅' : '❌'} {result.message}
                    </p>
                    {result.data && (
                      <div className="mt-4 p-4 bg-white rounded-xl overflow-auto max-h-96">
                        <pre className="text-[12px] text-drivo-text whitespace-pre-wrap">
                          {JSON.stringify(result.data, null, 2)}
                        </pre>
                      </div>
                    )}
                  </div>
                )}
              </form>
            )}

            {/* Delete Form */}
            {activeTab === 'delete' && (
              <form onSubmit={handleDelete} className="card">
                <h3 className="text-[20px] font-bold text-drivo-navy mb-4">{t("gdpr.deleteTitle")}</h3>
                
                <div className="p-5 bg-drivo-red-light border-2 border-red-300 rounded-2xl mb-6">
                  <div className="flex items-start gap-3">
                    <span className="text-3xl shrink-0">⚠️</span>
                    <div>
                      <h4 className="font-bold text-red-700 text-[15px] mb-2">{t("gdpr.warnTitle")}</h4>
                      <p className="text-[13px] text-red-600">{t("gdpr.warnBody")}</p>
                    </div>
                  </div>
                </div>

                <div className="space-y-4 mb-6">
                  <div>
                    <label className="text-[13px] font-semibold text-drivo-text-secondary mb-1.5 block">📧 {t("gdpr.email")}</label>
                    <input
                      type="email"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="your@email.com"
                      className="input"
                    />
                  </div>
                  <div>
                    <label className="text-[13px] font-semibold text-drivo-text-secondary mb-1.5 block">📱 {t("gdpr.phone")}</label>
                    <input
                      type="tel"
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      placeholder="+421 XXX XXX XXX"
                      className="input"
                    />
                  </div>
                </div>

                <label className="flex items-start gap-3 cursor-pointer mb-6 p-4 bg-gray-50 rounded-2xl">
                  <input
                    type="checkbox"
                    checked={deleteConfirmed}
                    onChange={(e) => setDeleteConfirmed(e.target.checked)}
                    className="mt-1 w-5 h-5 rounded border-gray-300 text-red-600 focus:ring-red-500"
                    required
                  />
                  <span className="text-[13px] text-drivo-text">
                    {t("gdpr.confirm")}
                  </span>
                </label>

                <button type="submit" className="btn-primary w-full bg-drivo-red hover:bg-red-700" disabled={loading || !deleteConfirmed || (!email && !phone)}>
                  {loading ? t("gdpr.deleting") : t("gdpr.submitDelete")}
                </button>

                {result && (
                  <div className={`mt-6 p-5 rounded-2xl ${result.success ? 'bg-drivo-green-light border border-drivo-green/20' : 'bg-drivo-red-light border border-red-300'}`}>
                    <p className={`font-semibold ${result.success ? 'text-drivo-green-dark' : 'text-red-700'}`}>
                      {result.success ? '✅' : '❌'} {result.message}
                    </p>
                    {result.deleted && (
                      <div className="mt-3 text-[13px] text-drivo-text-secondary">
                        <p>{t("gdpr.deleted", { bookings: result.deleted.bookings, messages: result.deleted.contactMessages, inquiries: result.deleted.rentalInquiries })}</p>
                      </div>
                    )}
                  </div>
                )}
              </form>
            )}

            {/* Contact for Data Requests */}
            <div className="mt-10 p-6 bg-gray-50 rounded-3xl">
              <h3 className="text-[18px] font-bold text-drivo-navy mb-3">{t("gdpr.helpTitle")}</h3>
              <p className="text-[14px] text-drivo-text-secondary mb-4">{t("gdpr.helpBody")}</p>
              <div className="space-y-2 text-[14px]">
                <p>📧 <strong>{t("gdpr.email")}:</strong> info@drivo.sk</p>
                <p>📞 <strong>{t("contact.phone")}:</strong> +421 908 467 335</p>
                <p>🏢 <strong>{t("gdpr.company")}:</strong> Drivo s.r.o., Bratislava, Slovakia</p>
                <p>🆔 <strong>{t("gdpr.vat")}:</strong> SK2122572452</p>
              </div>
            </div>
          </div>
        </section>
      </main>
      <Footer />
    </>
  );
}
