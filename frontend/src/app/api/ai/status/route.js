import { NextResponse } from "next/server";

export async function GET() {
  const configured = Boolean(process.env.SARVAM_API_KEY);
  return NextResponse.json({
    liveAiConfigured: configured,
    mode: configured ? "live" : "demo",
  });
}
