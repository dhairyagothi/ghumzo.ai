import { NextResponse } from "next/server";

export async function POST(request) {
  try {
    const key = process.env.SARVAM_API_KEY;
    if (!key) {
      return NextResponse.json(
        { error: "Speech generation key is not configured.", mode: "demo" },
        { status: 503 }
      );
    }

    const { text, language = "en-IN" } = await request.json();

    if (typeof text !== "string" || !text.trim() || text.length > 2500) {
      return NextResponse.json(
        { error: "Please provide valid text." },
        { status: 400 }
      );
    }

    const safeLanguage = ["hi-IN", "en-IN"].includes(language) ? language : "en-IN";

    const response = await fetch("https://api.sarvam.ai/text-to-speech", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "api-subscription-key": key,
      },
      body: JSON.stringify({
        text: text.slice(0, 2400),
        model: "bulbul:v4-flash",
        language_code: safeLanguage,
        speaker: "shubh_enhi_ads",
      }),
    });

    const result = await response.json();

    if (!response.ok) {
      console.error("Sarvam TTS error:", result);
      return NextResponse.json(
        { error: "Could not generate speech." },
        { status: 502 }
      );
    }

    return NextResponse.json({
      success: true,
      mode: "live",
      audio: result.audios?.[0] || null,
      format: "wav",
    });
  } catch (error) {
    console.error("Speech generation error:", error);
    return NextResponse.json(
      { error: "Speech generation failed." },
      { status: 500 }
    );
  }
}
