import { NextRequest, NextResponse } from "next/server";
import {
  cleanupUploadDir,
  parseRenderFormData,
  renderShortsVideo,
} from "@/lib/server/rendering";

export const maxDuration = 300;

type ProgressEvent =
  | { progress: number; status: string }
  | { progress: number; status: string; downloadUrl: string }
  | { progress: number; status: string; error: string };

function formatSseEvent(data: ProgressEvent) {
  return `data: ${JSON.stringify(data)}\n\n`;
}

export async function POST(req: NextRequest) {
  const encoder = new TextEncoder();

  try {
    const formData = await req.formData();
    const payload = await parseRenderFormData(formData);

    const stream = new ReadableStream<Uint8Array>({
      async start(controller) {
        const send = (event: ProgressEvent) => {
          controller.enqueue(encoder.encode(formatSseEvent(event)));
        };

        try {
          send({ progress: 0, status: "starting" });
          send({ progress: 0.05, status: "preparing" });

          const { outputPath } = await renderShortsVideo(payload, (renderProgress) => {
            send({
              progress: renderProgress.progress,
              status: renderProgress.encodedDoneIn === null ? "rendering" : "encoding",
            });
          });

          send({
            progress: 1,
            status: "completed",
            downloadUrl: `/api/render-download/${payload.requestId}`,
          });
        } catch (err: unknown) {
          console.error("Render progress error:", err);
          send({
            progress: 0,
            status: "error",
            error: err instanceof Error ? err.message : "렌더링 중 오류 발생",
          });
        } finally {
          cleanupUploadDir(payload.uploadDir).catch(() => {});
          controller.close();
        }
      },
      cancel() {
        cleanupUploadDir(payload.uploadDir).catch(() => {});
      },
    });

    return new NextResponse(stream, {
      headers: {
        "Content-Type": "text/event-stream; charset=utf-8",
        "Cache-Control": "no-cache, no-transform",
        Connection: "keep-alive",
      },
    });
  } catch (err: unknown) {
    console.error("Render progress setup error:", err);
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "렌더링 중 오류 발생" },
      { status: 500 }
    );
  }
}
