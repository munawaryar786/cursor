"use client";

import { useRef, useState } from "react";
import type { ServiceType } from "@/types/booking";
import type { AssistFill } from "@/lib/booking-assist";
import { useLanguage } from "@/lib/i18n/LanguageContext";

type SpeechRec = {
  lang: string;
  continuous: boolean;
  interimResults: boolean;
  onresult: ((ev: { results: { length: number; [i: number]: { [j: number]: { transcript: string } } } }) => void) | null;
  onend: (() => void) | null;
  onerror: (() => void) | null;
  start: () => void;
  stop: () => void;
};

export default function AiAssist({
  serviceType,
  serviceName,
  languagePref,
  onFill,
}: {
  serviceType: ServiceType;
  serviceName: string;
  languagePref: string;
  onFill: (fill: AssistFill) => void;
}) {
  const { t } = useLanguage();
  const [open, setOpen] = useState(false);
  const [mode, setMode] = useState<"voice" | "photo" | "text">("voice");
  const [text, setText] = useState("");
  const [listening, setListening] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const recRef = useRef<SpeechRec | null>(null);
  const fileRef = useRef<HTMLInputElement | null>(null);

  const lang =
    languagePref === "sk" ? "sk-SK" : languagePref === "cs" ? "cs-CZ" : languagePref === "de" ? "de-DE" : "en-US";

  const applyServer = async (payload: FormData | { text: string; service: ServiceType }) => {
    setBusy(true);
    setError("");
    try {
      const res =
        payload instanceof FormData
          ? await fetch("/api/bookings/assist", { method: "POST", body: payload })
          : await fetch("/api/bookings/assist", {
              method: "POST",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify(payload),
            });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || t("ai.fail"));
      onFill(data.fill || {});
      setOpen(false);
    } catch (err) {
      setError(err instanceof Error ? err.message : t("ai.couldNot"));
    } finally {
      setBusy(false);
    }
  };

  const startVoice = () => {
    const Ctor =
      typeof window !== "undefined"
        ? (window as unknown as { webkitSpeechRecognition?: new () => SpeechRec; SpeechRecognition?: new () => SpeechRec })
            .webkitSpeechRecognition ||
          (window as unknown as { SpeechRecognition?: new () => SpeechRec }).SpeechRecognition
        : undefined;
    if (!Ctor) {
      setMode("text");
      setError(t("ai.noVoice"));
      return;
    }
    const rec = new Ctor();
    rec.lang = lang;
    rec.continuous = true;
    rec.interimResults = true;
    rec.onresult = (ev) => {
      let said = "";
      for (let i = 0; i < ev.results.length; i += 1) said += ev.results[i][0].transcript + " ";
      setText(said.trim());
    };
    rec.onend = () => setListening(false);
    rec.onerror = () => {
      setListening(false);
      setError(t("ai.micStop"));
    };
    recRef.current = rec;
    rec.start();
    setListening(true);
    setError("");
  };

  const stopVoice = () => {
    recRef.current?.stop();
    setListening(false);
  };

  const submitText = () => {
    if (!text.trim()) {
      setError(t("ai.needText"));
      return;
    }
    applyServer({ text, service: serviceType });
  };

  const submitPhoto = async (file: File) => {
    const form = new FormData();
    form.set("image", file);
    form.set("text", text);
    form.set("service", serviceType);
    await applyServer(form);
  };

  return (
    <div className="rounded-2xl border border-drivo-green/30 bg-drivo-green-light/30 p-3">
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        className="w-full flex items-center justify-between text-left"
      >
        <span className="text-[13px] font-semibold text-drivo-text">
          ✨ {serviceName} — {t("ai.title")}
        </span>
        <span className="text-[11px] text-drivo-green font-medium">{open ? t("ai.hide") : t("ai.modes")}</span>
      </button>
      {open && (
        <div className="mt-3 space-y-3">
          <div className="grid grid-cols-3 gap-2">
            {([
              ["voice", t("ai.voice")],
              ["photo", t("ai.photo")],
              ["text", t("ai.text")],
            ] as const).map(([id, label]) => (
              <button
                key={id}
                type="button"
                onClick={() => {
                  setMode(id);
                  setError("");
                }}
                className={`py-2 rounded-xl text-[11px] font-semibold border ${
                  mode === id ? "border-drivo-green bg-white text-drivo-green-dark" : "border-transparent bg-white/50"
                }`}
              >
                {label}
              </button>
            ))}
          </div>
          <p className="text-[11px] text-drivo-text-muted">
            {t("ai.hint", { name: serviceName })}
          </p>
          {mode === "voice" && (
            <button
              type="button"
              onClick={listening ? stopVoice : startVoice}
              className={`w-full py-3 rounded-xl font-semibold text-sm ${
                listening ? "bg-red-600 text-white" : "bg-drivo-green text-white"
              }`}
            >
              {listening ? t("ai.stop") : t("ai.start")}
            </button>
          )}
          {mode === "photo" && (
            <>
              <input
                ref={fileRef}
                type="file"
                accept="image/*"
                capture="environment"
                className="hidden"
                onChange={(e) => {
                  const file = e.target.files?.[0];
                  if (file) submitPhoto(file);
                }}
              />
              <button
                type="button"
                disabled={busy}
                onClick={() => fileRef.current?.click()}
                className="w-full py-3 rounded-xl font-semibold text-sm bg-drivo-green text-white disabled:opacity-50"
              >
                {busy ? t("ai.reading") : t("ai.upload")}
              </button>
            </>
          )}
          <textarea
            value={text}
            onChange={(e) => setText(e.target.value)}
            rows={3}
            className="input resize-none text-[13px]"
            placeholder={t("ai.placeholder")}
          />
          <button
            type="button"
            disabled={busy}
            onClick={submitText}
            className="w-full py-2.5 rounded-xl text-sm font-semibold bg-drivo-navy text-white disabled:opacity-50"
          >
            {busy ? t("ai.filling") : t("ai.fill")}
          </button>
          {error && <p className="text-[12px] text-red-700">{error}</p>}
        </div>
      )}
    </div>
  );
}
