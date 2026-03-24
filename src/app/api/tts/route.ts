import { NextRequest, NextResponse } from "next/server";

const GOOGLE_TTS_API_KEY = process.env.GOOGLE_TTS_API_KEY;
const TTS_URL = "https://texttospeech.googleapis.com/v1/text:synthesize";

export async function POST(req: NextRequest) {
  if (!GOOGLE_TTS_API_KEY) {
    return NextResponse.json({ error: "GOOGLE_TTS_API_KEY not configured" }, { status: 500 });
  }

  try {
    const { text, voice = "ko-KR-Wavenet-A" } = await req.json();
    if (!text || typeof text !== "string") {
      return NextResponse.json({ error: "text required" }, { status: 400 });
    }

    const res = await fetch(`${TTS_URL}?key=${GOOGLE_TTS_API_KEY}`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        input: { text },
        voice: { languageCode: "ko-KR", name: voice },
        audioConfig: { audioEncoding: "MP3", speakingRate: 1.0 },
      }),
    });

    if (!res.ok) {
      const err = await res.json();
      return NextResponse.json({ error: err.error?.message || "TTS 실패" }, { status: res.status });
    }

    const data = await res.json();
    const audioBuffer = Buffer.from(data.audioContent, "base64");

    return new NextResponse(audioBuffer, {
      headers: {
        "Content-Type": "audio/mpeg",
        "Content-Length": String(audioBuffer.length),
      },
    });
  } catch (err: unknown) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "TTS 오류" },
      { status: 500 }
    );
  }
}
