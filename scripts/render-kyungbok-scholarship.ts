import path from "node:path";
import { bundle } from "@remotion/bundler";
import { renderMedia, selectComposition } from "@remotion/renderer";

const ROOT = process.cwd();

async function main() {
  const outputPath = path.join(
    process.env.HOME || "/home/daniel",
    "Downloads/경복대_장학금_숏폼.mp4"
  );

  const inputProps = {
    slides: [
      {
        imageUrl: "",
        text: "대학교 장학금\n264억?",
        prompt: "줌인",
        durationSec: 6.4,
      },
      {
        imageUrl: "",
        text: "1인당 평균\n425.8만 원",
        prompt: "팬 오른쪽",
        durationSec: 6.4,
      },
      {
        imageUrl: "",
        text: "재학생 92%가\n장학금 수혜",
        prompt: "슬로우줌인",
        durationSec: 6.4,
      },
      {
        imageUrl: "",
        text: "취업률 82.1%\n전국 1위",
        prompt: "시네마틱",
        durationSec: 6.4,
      },
      {
        imageUrl: "",
        text: "경복대학교 입학처\n☎ 031-570-9540",
        prompt: "틸트 업",
        durationSec: 6.4,
      },
    ],
    template: "full-text" as const,
    subtitleStyle: "pop" as const,
    transition: "slide-right" as const,
    effect: "none" as const,
    bgColor: "#000000",
    bgmUrl: "",
    bgmVolume: 0.15,
    subtitleFontSize: 90,
    subtitleColor: "#ffffff",
    subtitlePosition: "center" as const,
  };

  console.log("📦 Bundling Remotion project...");
  const bundled = await bundle({
    entryPoint: path.join(ROOT, "src/remotion/index.ts"),
    webpackOverride: (c) => {
      c.resolve = c.resolve || {};
      c.resolve.alias = {
        ...(c.resolve.alias || {}),
        "@": path.join(ROOT, "src"),
      };
      return c;
    },
  });

  console.log("🎬 Selecting composition...");
  const composition = await selectComposition({
    serveUrl: bundled,
    id: "ShortsVideo",
    inputProps,
  });

  console.log(
    `🎥 Rendering ${composition.durationInFrames} frames (${(composition.durationInFrames / 30).toFixed(1)}s) at ${composition.width}x${composition.height}...`
  );

  await renderMedia({
    composition,
    serveUrl: bundled,
    codec: "h264",
    outputLocation: outputPath,
    inputProps,
  });

  console.log(`✅ DONE: ${outputPath}`);
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
