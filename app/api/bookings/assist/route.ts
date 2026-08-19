import { NextRequest, NextResponse } from "next/server";
import { parseTripText, type AssistFill } from "@/lib/booking-assist";
import type { ServiceType } from "@/types/booking";

export const runtime = "nodejs";

function jsonResult(fill: AssistFill, source: string) {
  return NextResponse.json({ success: true, source, fill });
}

async function fromOpenAiImage(base64: string, mime: string, hint: string, service?: ServiceType) {
  const key = process.env.OPENAI_API_KEY;
  if (!key) return null;
  const res = await fetch("https://api.openai.com/v1/chat/completions", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${key}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      model: "gpt-4o-mini",
      temperature: 0,
      messages: [
        {
          role: "system",
          content:
            "Extract a taxi booking. Reply JSON only: pickupAddress, dropoffAddress, tripMode (NOW|SCHEDULED), scheduledDate (YYYY-MM-DD), scheduledTime (HH:MM), passengerCount, specialNotes, extras (object of string values), serviceType (standard|accessible|senior|children|airport).",
        },
        {
          role: "user",
          content: [
            { type: "text", text: hint || "Read this trip photo and extract booking details." },
            { type: "image_url", image_url: { url: `data:${mime};base64,${base64}` } },
          ],
        },
      ],
    }),
  });
  if (!res.ok) return null;
  const data = await res.json();
  const raw = data.choices?.[0]?.message?.content || "";
  const json = raw.match(/\{[\s\S]*\}/);
  if (!json) return parseTripText(raw, service);
  try {
    return { ...parseTripText(hint || raw, service), ...JSON.parse(json[0]) } as AssistFill;
  } catch {
    return parseTripText(raw, service);
  }
}

export async function POST(request: NextRequest) {
  try {
    const contentType = request.headers.get("content-type") || "";
    let text = "";
    let service: ServiceType | undefined;
    let imageFill: AssistFill | null = null;

    if (contentType.includes("multipart/form-data")) {
      const form = await request.formData();
      text = String(form.get("text") || "");
      service = (form.get("service") as ServiceType) || undefined;
      const file = form.get("image");
      if (file instanceof File && file.size > 0) {
        const buf = Buffer.from(await file.arrayBuffer());
        imageFill = await fromOpenAiImage(buf.toString("base64"), file.type || "image/jpeg", text, service);
      }
    } else {
      const body = await request.json();
      text = String(body.text || body.transcript || "");
      service = body.service;
    }

    const fill = imageFill || parseTripText(text, service);
    return jsonResult(fill, imageFill ? "image" : "text");
  } catch (error) {
    console.error("Booking assist:", error);
    return NextResponse.json({ error: "Could not read trip details" }, { status: 500 });
  }
}
