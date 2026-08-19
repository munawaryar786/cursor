"use client";
import { useState } from "react";

export default function ContactForm() {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [subject, setSubject] = useState("General Inquiry");
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);
  const [status, setStatus] = useState<{ ok: boolean; text: string } | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setStatus(null);
    setLoading(true);
    try {
      const res = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, email, subject, message }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Failed to send message");
      setStatus({ ok: true, text: "✅ Message sent. We'll reply within 24 hours." });
      setName(""); setEmail(""); setSubject("General Inquiry"); setMessage("");
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : "Something went wrong";
      setStatus({ ok: false, text: `❌ ${msg}` });
    } finally {
      setLoading(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div>
        <label className="text-[12px] font-semibold text-drivo-text-secondary mb-1.5 block">Name *</label>
        <input type="text" value={name} onChange={(e) => setName(e.target.value)} placeholder="Your name" className="input" required />
      </div>
      <div>
        <label className="text-[12px] font-semibold text-drivo-text-secondary mb-1.5 block">Email *</label>
        <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="your@email.com" className="input" required />
      </div>
      <div>
        <label className="text-[12px] font-semibold text-drivo-text-secondary mb-1.5 block">Subject</label>
        <select value={subject} onChange={(e) => setSubject(e.target.value)} className="input">
          <option>General Inquiry</option>
          <option>Booking Help</option>
          <option>Accessible Transport</option>
          <option>Driver Application</option>
          <option>Partnership</option>
        </select>
      </div>
      <div>
        <label className="text-[12px] font-semibold text-drivo-text-secondary mb-1.5 block">Message *</label>
        <textarea rows={4} value={message} onChange={(e) => setMessage(e.target.value)} placeholder="How can we help?" className="input resize-none" required minLength={10} />
      </div>
      {status && (
        <div className={`p-3 rounded-xl text-[13px] font-medium ${status.ok ? "bg-green-50 text-green-800 border border-green-200" : "bg-red-50 text-red-700 border border-red-200"}`}>
          {status.text}
        </div>
      )}
      <button type="submit" disabled={loading} className="btn-primary w-full disabled:opacity-60">
        {loading ? "Sending..." : "Send Message →"}
      </button>
    </form>
  );
}
