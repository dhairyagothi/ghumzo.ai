import { NextResponse } from "next/server";

export async function POST(request) {
  try {
    const key = process.env.SARVAM_API_KEY;
    if (!key) {
      return NextResponse.json(
        { error: "Speech recognition key is not configured.", mode: "demo" },
        { status: 503 }
      );
    }

    const incoming = await request.formData();
    const audio = incoming.get("file");
    const mode = incoming.get("mode") === "codemix" ? "codemix" : "transcribe";

    if (!(audio instanceof Blob) || audio.size === 0) {
      return NextResponse.json(
        { error: "Please provide an audio recording." },
        { status: 400 }
      );
    }

    const form = new FormData();
    form.append("file", audio, "recording.webm");
    form.append("model", "saaras:v4");
    form.append("mode", mode);

    const response = await fetch("https://api.sarvam.ai/speech-to-text", {
      method: "POST",
      headers: {
        "api-subscription-key": key,
      },
      body: form,
    });

    const result = await response.json();

    if (!response.ok) {
      console.error("Sarvam STT error:", result);
      return NextResponse.json(
        { error: "Could not recognise your speech." },
        { status: 502 }
      );
    }

    return NextResponse.json({
      success: true,
      mode: "live",
      transcript: result.transcript || "",
      languageCode: result.language_code || null,
    });
  } catch (error) {
    console.error("Transcription error:", error);
    return NextResponse.json(
      { error: "Speech recognition failed. Please try again." },
      { status: 500 }
    );
  }
}
