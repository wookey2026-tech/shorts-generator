import { NextRequest, NextResponse } from "next/server";

export async function POST(req: NextRequest) {
  try {
    const { text, to = "ko" } = await req.json();
    if (!text || typeof text !== "string") {
      return NextResponse.json({ error: "text required" }, { status: 400 });
    }

    // Dynamic import to avoid SSR bundling issues
    const translate = (await import("google-translate-api-x")).default;
    const result = await translate(text, { to });

    return NextResponse.json({ translated: result.text, from: result.from.language.iso });
  } catch (err: unknown) {
    console.error("Translate error:", err);
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "번역 실패" },
      { status: 500 }
    );
  }
}
