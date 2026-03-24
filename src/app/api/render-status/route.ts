import { NextRequest, NextResponse } from "next/server";
import { getRenderJob } from "@/lib/server/render-jobs";

export async function GET(req: NextRequest) {
  const requestId = req.nextUrl.searchParams.get("requestId");

  if (!requestId) {
    return NextResponse.json({ error: "requestId is required" }, { status: 400 });
  }

  const job = getRenderJob(requestId);

  if (!job) {
    return NextResponse.json(
      { progress: 0, status: "unknown" },
      { status: 404 }
    );
  }

  return NextResponse.json(job);
}
