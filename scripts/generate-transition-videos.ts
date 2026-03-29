import path from "node:path";
import fs from "node:fs";
import { bundle } from "@remotion/bundler";
import { renderMedia, selectComposition } from "@remotion/renderer";

const ROOT = process.cwd();
const OUT_DIR = path.join(ROOT, "out", "videos");
const ENTRY = path.join(ROOT, "src", "remotion", "index.ts");

const TRANSITIONS: { id: string; label: string }[] = [
  { id: "fade", label: "페이드" },
  { id: "slide-right", label: "오른쪽 슬라이드" },
  { id: "slide-left", label: "왼쪽 슬라이드" },
  { id: "slide-up", label: "위로 슬라이드" },
  { id: "slide-down", label: "아래로 슬라이드" },
  { id: "wipe-right", label: "오른쪽 와이프" },
  { id: "wipe-left", label: "왼쪽 와이프" },
  { id: "wipe-up", label: "위로 와이프" },
  { id: "wipe-down", label: "아래로 와이프" },
  { id: "flip-right", label: "오른쪽 플립" },
  { id: "flip-left", label: "왼쪽 플립" },
  { id: "flip-up", label: "위로 플립" },
  { id: "flip-down", label: "아래로 플립" },
  { id: "clock-wipe", label: "시계 와이프" },
  { id: "iris", label: "아이리스" },
  { id: "cube-right", label: "오른쪽 큐브" },
  { id: "cube-left", label: "왼쪽 큐브" },
  { id: "dissolve", label: "디졸브" },
  { id: "zoom-in", label: "줌 인" },
  { id: "zoom-out", label: "줌 아웃" },
];

const baseProps = {
  template: "capcut-bold" as const,
  subtitleStyle: "snap" as const,
  transition: "fade" as const,
  effect: "none" as const,
  bgColor: "#000000",
  bgmUrl: "",
  bgmVolume: 0,
};

async function main() {
  fs.mkdirSync(OUT_DIR, { recursive: true });

  console.log("Bundling Remotion project...");
  const bundled = await bundle({
    entryPoint: ENTRY,
    webpackOverride: (c) => {
      c.resolve = c.resolve || {};
      c.resolve.alias = {
        ...(c.resolve.alias || {}),
        "@": path.resolve(ROOT, "src"),
      };
      return c;
    },
  });

  console.log(`\nRendering ${TRANSITIONS.length} transition videos (2 slides x 3s = 6s each)...\n`);

  for (let i = 0; i < TRANSITIONS.length; i++) {
    const { id, label } = TRANSITIONS[i];
    const tag = `[${String(i + 1).padStart(2)}/${TRANSITIONS.length}]`;
    const outputPath = path.join(OUT_DIR, `transition-${id}.mp4`);

    const props = {
      ...baseProps,
      transition: id,
      slides: [
        {
          imageUrl: `/public/test-images/1.jpg`,
          text: "슬라이드 1",
          prompt: "",
          durationSec: 3,
        },
        {
          imageUrl: `/public/test-images/2.jpg`,
          text: "슬라이드 2",
          prompt: "",
          durationSec: 3,
        },
      ],
    };

    console.log(`${tag} ${id} — ${label}`);

    const composition = await selectComposition({
      serveUrl: bundled,
      id: "ShortsVideo",
      inputProps: props,
    });

    await renderMedia({
      composition,
      serveUrl: bundled,
      codec: "h264",
      outputLocation: outputPath,
      inputProps: props,
    });

    console.log(`     -> ${outputPath}`);
  }

  console.log(`\nDone! ${TRANSITIONS.length} videos saved to ${OUT_DIR}`);
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
