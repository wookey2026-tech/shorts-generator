import { NextRequest, NextResponse } from "next/server";
import path from "path";
import fs from "fs/promises";
import { v4 as uuid } from "uuid";

export const maxDuration = 300; // 5 min timeout for Railway

// Lazy-load heavy modules to avoid bundling issues
async function getRemotion() {
  const { bundle } = await import("@remotion/bundler");
  const { renderMedia, selectComposition } = await import("@remotion/renderer");
  return { bundle, renderMedia, selectComposition };
}

// Cache the bundle location
let bundleLocation: string | null = null;

async function ensureBundle() {
  if (bundleLocation) return bundleLocation;
  const { bundle } = await getRemotion();
  bundleLocation = await bundle({
    entryPoint: path.resolve(process.cwd(), "src/remotion/index.ts"),
    webpackOverride: (config) => config,
  });
  return bundleLocation;
}

export async function POST(req: NextRequest) {
  const requestId = uuid();
  const renderDir = path.join("/tmp", "shorts-renders");
  const uploadDir = path.join("/tmp", "shorts-uploads", requestId);
  await fs.mkdir(renderDir, { recursive: true });
  await fs.mkdir(uploadDir, { recursive: true });

  try {
    const formData = await req.formData();
    const template = (formData.get("template") as string) || "capcut-bold";
    const subtitleStyle = (formData.get("subtitleStyle") as string) || "snap";
    const bgmVolume = parseFloat((formData.get("bgmVolume") as string) || "0.3");

    // Handle BGM file upload
    let bgmUrl = "";
    const bgmFile = formData.get("bgmFile") as File | null;
    if (bgmFile) {
      const ext = bgmFile.name.split(".").pop() || "mp3";
      const bgmPath = path.join(uploadDir, `bgm.${ext}`);
      const buffer = Buffer.from(await bgmFile.arrayBuffer());
      await fs.writeFile(bgmPath, buffer);
      bgmUrl = `file://${bgmPath}`;
    }
    const slidesJson = formData.get("slides") as string;
    const slidesData = JSON.parse(slidesJson) as Array<{
      text: string;
      prompt: string;
      hasImage: boolean;
      durationSec: number;
    }>;

    // Save uploaded images and build slide props
    const slides = await Promise.all(
      slidesData.map(async (s, i) => {
        let imageUrl = "";
        const imageFile = formData.get(`image_${i}`) as File | null;
        if (imageFile && s.hasImage) {
          const ext = imageFile.name.split(".").pop() || "jpg";
          const filename = `${uuid()}.${ext}`;
          const filepath = path.join(uploadDir, filename);
          const buffer = Buffer.from(await imageFile.arrayBuffer());
          await fs.writeFile(filepath, buffer);
          imageUrl = `file://${filepath}`;
        }
        return {
          imageUrl,
          text: s.text,
          prompt: s.prompt || "",
          durationSec: s.durationSec || 3,
        };
      })
    );

    // Bundle and render
    const serveUrl = await ensureBundle();
    const { renderMedia, selectComposition } = await getRemotion();

    const inputProps = {
      slides,
      template,
      subtitleStyle,
      bgColor: "#000000",
      bgmUrl,
      bgmVolume,
    };

    const composition = await selectComposition({
      serveUrl,
      id: "ShortsVideo",
      inputProps,
    });

    const outputPath = path.join(renderDir, `${requestId}.mp4`);

    await renderMedia({
      composition,
      serveUrl,
      codec: "h264",
      outputLocation: outputPath,
      inputProps,
    });

    // Read and return the file
    const videoBuffer = await fs.readFile(outputPath);

    // Cleanup render output + uploaded images
    fs.unlink(outputPath).catch(() => {});
    fs.rm(uploadDir, { recursive: true }).catch(() => {});

    return new NextResponse(videoBuffer, {
      headers: {
        "Content-Type": "video/mp4",
        "Content-Disposition": `attachment; filename="shorts_${Date.now()}.mp4"`,
      },
    });
  } catch (err: unknown) {
    // Cleanup on error
    fs.rm(uploadDir, { recursive: true }).catch(() => {});
    console.error("Render error:", err);
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "렌더링 중 오류 발생" },
      { status: 500 }
    );
  }
}
