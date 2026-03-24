import { NextRequest, NextResponse } from "next/server";
import fs from "fs/promises";
import {
  clearRenderJob,
  setRenderJob,
} from "@/lib/server/render-jobs";
import {
  cleanupUploadDir,
  parseRenderFormData,
  renderShortsVideo,
} from "@/lib/server/rendering";

export const maxDuration = 300; // 5 min timeout for Railway

export async function POST(req: NextRequest) {
  let uploadDir = "";
  let requestId = "";

  try {
    const formData = await req.formData();
    const payload = await parseRenderFormData(formData);
    uploadDir = payload.uploadDir;
    requestId = payload.requestId;

    setRenderJob(requestId, { progress: 0.02, status: "preparing" });

    const { outputPath } = await renderShortsVideo(payload, (progress) => {
      setRenderJob(requestId, {
        progress: progress.progress,
        status: progress.encodedDoneIn === null ? "rendering" : "encoding",
      });
    });

    setRenderJob(requestId, { progress: 1, status: "completed" });

    // Read and return the file
    const videoBuffer = await fs.readFile(outputPath);

    // Cleanup render output + uploaded images
    fs.unlink(outputPath).catch(() => {});
    cleanupUploadDir(uploadDir).catch(() => {});

    return new NextResponse(videoBuffer, {
      headers: {
        "Content-Type": "video/mp4",
        "Content-Disposition": `attachment; filename="shorts_${Date.now()}.mp4"`,
        "X-Render-Request-Id": requestId,
      },
    });
  } catch (err: unknown) {
    // Cleanup on error
    cleanupUploadDir(uploadDir).catch(() => {});
    if (requestId) {
      setRenderJob(requestId, {
        progress: 0,
        status: "error",
        error: err instanceof Error ? err.message : "렌더링 중 오류 발생",
      });
    }
    console.error("Render error:", err);
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "렌더링 중 오류 발생" },
      { status: 500 }
    );
  } finally {
    if (requestId) {
      setTimeout(() => {
        clearRenderJob(requestId);
      }, 1000 * 60 * 10);
    }
  }
}
