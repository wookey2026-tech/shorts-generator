import path from "path";
import fs from "fs/promises";
import { bundle } from "@remotion/bundler";
import { renderMedia, selectComposition, type RenderMediaProgress } from "@remotion/renderer";
import { v4 as uuid } from "uuid";

export type RenderRequestPayload = {
  requestId: string;
  uploadDir: string;
  renderDir: string;
  template: string;
  subtitleStyle: string;
  subtitleFontSize: number;
  subtitleColor: string;
  subtitlePosition: "bottom" | "center" | "top";
  bgmVolume: number;
  bgmUrl: string;
  slides: Array<{
    imageUrl: string;
    videoUrl?: string;
    text: string;
    prompt: string;
    durationSec: number;
  }>;
};

const TMP_RENDER_DIR = path.join("/tmp", "shorts-renders");
const TMP_UPLOAD_ROOT = path.join("/tmp", "shorts-uploads");

let bundleLocation: string | null = null;

export async function ensureRenderDirectories(requestId: string) {
  const renderDir = TMP_RENDER_DIR;
  const uploadDir = path.join(TMP_UPLOAD_ROOT, requestId);
  await fs.mkdir(renderDir, { recursive: true });
  await fs.mkdir(uploadDir, { recursive: true });
  return { renderDir, uploadDir };
}

export async function ensureBundle() {
  if (bundleLocation) return bundleLocation;
  bundleLocation = await bundle({
    entryPoint: path.resolve(process.cwd(), "src/remotion/index.ts"),
    webpackOverride: (config) => {
      config.resolve = config.resolve || {};
      config.resolve.alias = {
        ...(config.resolve.alias || {}),
        "@": path.resolve(process.cwd(), "src"),
      };
      return config;
    },
    publicDir: path.resolve(process.cwd(), "public"),
  });
  return bundleLocation;
}

export async function parseRenderFormData(formData: FormData): Promise<RenderRequestPayload> {
  const requestId = (formData.get("requestId") as string) || uuid();
  const { renderDir, uploadDir } = await ensureRenderDirectories(requestId);
  const template = (formData.get("template") as string) || "capcut-bold";
  const subtitleStyle = (formData.get("subtitleStyle") as string) || "snap";
  const subtitleFontSize = parseInt((formData.get("subtitleFontSize") as string) || "72");
  const subtitleColor = (formData.get("subtitleColor") as string) || "#ffffff";
  const subtitlePosition = (formData.get("subtitlePosition") as "bottom" | "center" | "top") || "bottom";
  const bgmVolume = parseFloat((formData.get("bgmVolume") as string) || "0.3");

  let bgmUrl = "";
  const bgmFile = formData.get("bgmFile") as File | null;
  if (bgmFile) {
    const ext = bgmFile.name.split(".").pop() || "mp3";
    const bgmPath = path.join(uploadDir, `bgm.${ext}`);
    const buffer = Buffer.from(await bgmFile.arrayBuffer());
    await fs.writeFile(bgmPath, buffer);
    bgmUrl = bgmPath;
  }

  const slidesJson = formData.get("slides") as string;
  const slidesData = JSON.parse(slidesJson) as Array<{
    text: string;
    prompt: string;
    hasImage: boolean;
    hasVideo: boolean;
    durationSec: number;
  }>;

  const slides = await Promise.all(
    slidesData.map(async (slide, index) => {
      let imageUrl = "";
      let videoUrl: string | undefined;

      const imageFile = formData.get(`image_${index}`) as File | null;
      if (imageFile && slide.hasImage) {
        const ext = imageFile.name.split(".").pop() || "jpg";
        const filename = `${uuid()}.${ext}`;
        const filepath = path.join(uploadDir, filename);
        const buffer = Buffer.from(await imageFile.arrayBuffer());
        await fs.writeFile(filepath, buffer);
        imageUrl = filepath;
      }

      const videoFile = formData.get(`video_${index}`) as File | null;
      if (videoFile && slide.hasVideo) {
        const ext = videoFile.name.split(".").pop() || "mp4";
        const filename = `${uuid()}.${ext}`;
        const filepath = path.join(uploadDir, filename);
        const buffer = Buffer.from(await videoFile.arrayBuffer());
        await fs.writeFile(filepath, buffer);
        videoUrl = filepath;
      }

      return {
        imageUrl,
        videoUrl,
        text: slide.text,
        prompt: slide.prompt || "",
        durationSec: slide.durationSec || 3,
      };
    })
  );

  return {
    requestId,
    uploadDir,
    renderDir,
    template,
    subtitleStyle,
    subtitleFontSize,
    subtitleColor,
    subtitlePosition,
    bgmVolume,
    bgmUrl,
    slides,
  };
}

export async function renderShortsVideo(
  payload: RenderRequestPayload,
  onProgress?: (progress: RenderMediaProgress) => void
) {
  const serveUrl = await ensureBundle();

  // Copy uploaded files into bundle's public dir so Remotion can serve them
  const bundlePublic = path.join(serveUrl, "public");
  await fs.mkdir(bundlePublic, { recursive: true });
  for (const slide of payload.slides) {
    if (slide.imageUrl && slide.imageUrl.startsWith("/tmp/")) {
      const filename = path.basename(slide.imageUrl);
      const dest = path.join(bundlePublic, filename);
      try { await fs.copyFile(slide.imageUrl, dest); } catch {}
      slide.imageUrl = `/public/${filename}`;
    }
    if (slide.videoUrl && slide.videoUrl.startsWith("/tmp/")) {
      const filename = path.basename(slide.videoUrl);
      const dest = path.join(bundlePublic, filename);
      try { await fs.copyFile(slide.videoUrl, dest); } catch {}
      slide.videoUrl = `/public/${filename}`;
    }
  }
  if (payload.bgmUrl && payload.bgmUrl.startsWith("/tmp/")) {
    const filename = path.basename(payload.bgmUrl);
    const dest = path.join(bundlePublic, filename);
    try { await fs.copyFile(payload.bgmUrl, dest); } catch {}
    payload.bgmUrl = `/public/${filename}`;
  }
  const inputProps = {
    slides: payload.slides,
    template: payload.template,
    subtitleStyle: payload.subtitleStyle,
    bgColor: "#000000",
    bgmUrl: payload.bgmUrl,
    bgmVolume: payload.bgmVolume,
    subtitleFontSize: payload.subtitleFontSize,
    subtitleColor: payload.subtitleColor,
    subtitlePosition: payload.subtitlePosition,
  };

  const chromiumExecutable = process.env.REMOTION_CHROME_EXECUTABLE_PATH || undefined;

  const composition = await selectComposition({
    serveUrl,
    id: "ShortsVideo",
    inputProps,
    browserExecutable: chromiumExecutable,
  });

  const outputPath = path.join(payload.renderDir, `${payload.requestId}.mp4`);

  await renderMedia({
    composition,
    serveUrl,
    codec: "h264",
    outputLocation: outputPath,
    inputProps,
    onProgress,
    browserExecutable: chromiumExecutable,
    timeoutInMilliseconds: 120000,
  });

  return { outputPath, serveUrl };
}

export async function cleanupUploadDir(uploadDir: string) {
  await fs.rm(uploadDir, { recursive: true, force: true }).catch(() => {});
}
