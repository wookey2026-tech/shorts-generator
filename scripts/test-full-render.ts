import path from "node:path";
import { bundle } from "@remotion/bundler";
import { renderMedia, selectComposition } from "@remotion/renderer";

const ROOT = process.cwd();

async function main() {
  console.log("Bundling...");
  const bundled = await bundle({
    entryPoint: path.join(ROOT, "src/remotion/index.ts"),
    webpackOverride: (c) => {
      c.resolve = c.resolve || {};
      c.resolve.alias = { ...(c.resolve.alias || {}), "@": path.join(ROOT, "src") };
      return c;
    },
  });

  const inputProps = {
    slides: [
      {
        imageUrl: "/public/test-images/1.jpg",
        text: "올 시즌 머스트해브 부츠",
        prompt: "줌인",
        durationSec: 4,
        ttsUrl: "/public/test-images/tts-1.mp3",
      },
      {
        imageUrl: "/public/test-images/2.jpg",
        text: "캐주얼부터 스트릿까지",
        prompt: "팬 오른쪽",
        durationSec: 4,
        ttsUrl: "/public/test-images/tts-2.mp3",
      },
      {
        imageUrl: "/public/test-images/3.jpg",
        text: "도심 속 스타일링 포인트",
        prompt: "시네마틱",
        durationSec: 4,
        ttsUrl: "/public/test-images/tts-3.mp3",
      },
      {
        imageUrl: "/public/test-images/4.jpg",
        text: "카페에서도 완벽한 룩",
        prompt: "슬로우줌인",
        durationSec: 4,
        ttsUrl: "/public/test-images/tts-4.mp3",
      },
      {
        imageUrl: "/public/test-images/5.jpg",
        text: "야간 스트릿 무드까지",
        prompt: "틸트 업",
        durationSec: 4,
        ttsUrl: "/public/test-images/tts-5.mp3",
      },
    ],
    template: "capcut-bold",
    subtitleStyle: "snap",
    transition: "fade",
    effect: "none",
    bgColor: "#000000",
    bgmUrl: "/public/test-images/bgm.mp3",
    bgmVolume: 0.15,
  };

  console.log("Selecting composition...");
  const composition = await selectComposition({
    serveUrl: bundled,
    id: "ShortsVideo",
    inputProps,
  });

  console.log(`Rendering ${composition.durationInFrames} frames (${composition.durationInFrames / 30}s)...`);
  await renderMedia({
    composition,
    serveUrl: bundled,
    codec: "h264",
    outputLocation: path.join(ROOT, "out/videos/test-full-integrated.mp4"),
    inputProps,
  });

  console.log("DONE: out/videos/test-full-integrated.mp4");
}

main().catch((e) => { console.error(e); process.exit(1); });
