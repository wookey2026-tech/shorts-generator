import path from "node:path";
import fs from "node:fs";
import { bundle } from "@remotion/bundler";
import { renderMedia, selectComposition } from "@remotion/renderer";

const ROOT = process.cwd();
const OUT_DIR = path.join(ROOT, "out", "videos");
const ENTRY = path.join(ROOT, "src", "remotion", "index.ts");

const SUBTITLES: { id: string; label: string }[] = [
  { id: "snap", label: "스냅" },
  { id: "typing", label: "타이핑" },
  { id: "bounce", label: "바운스" },
  { id: "highlight", label: "하이라이트" },
  { id: "fade", label: "페이드" },
  { id: "glow", label: "글로우" },
  { id: "neon", label: "네온" },
  { id: "shake", label: "흔들림" },
  { id: "pop", label: "팝" },
  { id: "slide-left", label: "왼쪽 슬라이드" },
  { id: "slide-right", label: "오른쪽 슬라이드" },
  { id: "slide-up", label: "위로 슬라이드" },
  { id: "wave", label: "웨이브" },
  { id: "blur-in", label: "블러 인" },
  { id: "color-shift", label: "색상 전환" },
  { id: "outline-pulse", label: "외곽선 펄스" },
  { id: "rotate-in", label: "회전 등장" },
  { id: "glitch", label: "글리치" },
  { id: "karaoke", label: "가라오케" },
  { id: "split", label: "분할" },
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

  console.log(`\nRendering ${SUBTITLES.length} subtitle videos (1 slide x 5s each)...\n`);

  for (let i = 0; i < SUBTITLES.length; i++) {
    const { id, label } = SUBTITLES[i];
    const tag = `[${String(i + 1).padStart(2)}/${SUBTITLES.length}]`;
    const outputPath = path.join(OUT_DIR, `subtitle-${id}.mp4`);

    const props = {
      ...baseProps,
      subtitleStyle: id,
      slides: [
        {
          imageUrl: `/public/test-images/1.jpg`,
          text: "자막효과 테스트",
          prompt: "",
          durationSec: 5,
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

  console.log(`\nDone! ${SUBTITLES.length} videos saved to ${OUT_DIR}`);
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
