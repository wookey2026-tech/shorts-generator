import { NextRequest, NextResponse } from "next/server";

export async function POST(req: NextRequest) {
  try {
    const { text, voice = "ko-KR-SunHiNeural" } = await req.json();

    if (!text || typeof text !== "string") {
      return NextResponse.json({ error: "text is required" }, { status: 400 });
    }

    const { tts } = await import("edge-tts");
    const audioBuffer: Buffer = await tts(text, { voice });
    const bytes = new Uint8Array(audioBuffer);

    return new NextResponse(bytes, {
      headers: {
        "Content-Type": "audio/mpeg",
        "Content-Length": String(bytes.length),
      },
    });
  } catch (err: unknown) {
    console.error("TTS error:", err);
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "TTS 생성 실패" },
      { status: 500 }
    );
  }
}
