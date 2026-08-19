"use client";

let ctx: AudioContext | null = null;

export function unlockNotifyAudio() {
  try {
    if (!ctx) ctx = new AudioContext();
    if (ctx.state === "suspended") ctx.resume();
  } catch {
    /* ignore */
  }
}

function beep(start: number, freq: number, duration: number) {
  if (!ctx) return;
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = "sine";
  osc.frequency.value = freq;
  gain.gain.setValueAtTime(0.0001, start);
  gain.gain.exponentialRampToValueAtTime(0.18, start + 0.02);
  gain.gain.exponentialRampToValueAtTime(0.0001, start + duration);
  osc.connect(gain);
  gain.connect(ctx.destination);
  osc.start(start);
  osc.stop(start + duration + 0.02);
}

/** Uber-style double chime for a new assigned job. */
export function playJobAlert() {
  unlockNotifyAudio();
  if (!ctx) return;
  const t = ctx.currentTime;
  beep(t, 880, 0.16);
  beep(t + 0.2, 1174, 0.22);
  try {
    navigator.vibrate?.([180, 80, 180]);
  } catch {
    /* ignore */
  }
}

export async function requestPushPermission() {
  if (typeof window === "undefined" || !("Notification" in window)) return "denied";
  if (Notification.permission === "granted") return "granted";
  if (Notification.permission === "denied") return "denied";
  try {
    return await Notification.requestPermission();
  } catch {
    return "denied";
  }
}

export function showBrowserNotification(title: string, body: string, tag?: string) {
  if (typeof window === "undefined" || !("Notification" in window)) return;
  if (Notification.permission !== "granted") return;
  try {
    new Notification(title, {
      body,
      tag: tag || "drivo-driver",
      lang: "sk",
    });
  } catch {
    /* ignore */
  }
}
