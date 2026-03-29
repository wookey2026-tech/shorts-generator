import path from "node:path";
import fs from "node:fs";
import { bundle } from "@remotion/bundler";
import { renderMedia, selectComposition } from "@remotion/renderer";

const ROOT = process.cwd();
const OUT_DIR = path.join(ROOT, "out", "videos");
const ENTRY = path.join(ROOT, "src", "remotion", "index.ts");

// 20 templates (Three.js 3개 제외: cube-3d, particle-text, starwars-crawl)
const TEMPLATES: { id: string; label: string }[] = [
  { id: "capcut-bold", label: "캡컷볼드" },
  { id: "canva-clean", label: "캔바클린" },
  { id: "news-flash", label: "뉴스플래시" },
  { id: "cinematic", label: "시네마틱" },
  { id: "full-text", label: "텍스트 중심" },
  { id: "filmstrip", label: "필름스트립" },
  { id: "polaroid", label: "폴라로이드" },
  { id: "retro-vhs", label: "레트로VHS" },
  { id: "magazine", label: "매거진" },
  { id: "gradient-wave", label: "네온 글로우" },
  { id: "minimal-dark", label: "미니멀다크" },
  { id: "quote", label: "명언" },
  { id: "spotlight", label: "스포트라이트" },
  { id: "vintage", label: "빈티지" },
  { id: "neon-city", label: "네온시티" },
  { id: "paper", label: "카톡(Chat)" },
  { id: "comic", label: "TikTok" },
  { id: "minimal-white", label: "Album Cover" },
  { id: "typewriter", label: "iOS 알림" },
  { id: "bokeh", label: "보케" },
];

const CAPTIONS = [
  "오늘의 커피 꿀조합",
  "여행의 시작",
  "맛있는 레시피",
  "일상 브이로그",
  "꿀팁 대방출",
];

function makeSlides() {
  return Array.from({ length: 5 }, (_, i) => ({
    imageUrl: `/public/test-images/${i + 1}.jpg`,
    text: CAPTIONS[i],
    prompt: "",
    durationSec: 3,
  }));
}

async function main() {
  fs.mkdirSync(OUT_DIR, { recursive: true });

  console.log("Bundling Remotion project...");
  const bundled = await bundle({
    entryPoint: ENTRY,
    publicDir: path.join(ROOT, "public"),
    webpackOverride: (c) => {
      c.resolve = c.resolve || {};
      c.resolve.alias = {
        ...(c.resolve.alias || {}),
        "@": path.resolve(ROOT, "src"),
      };
      return c;
    },
  });

  const slides = makeSlides();

  console.log(`Rendering ${TEMPLATES.length} videos...\n`);

  for (let i = 0; i < TEMPLATES.length; i++) {
    const { id, label: displayName } = TEMPLATES[i];
    const label = `[${String(i + 1).padStart(2)}/${TEMPLATES.length}]`;
    const outputPath = path.join(OUT_DIR, `template-${id}.mp4`);

    console.log(`${label} ${displayName} (${id})`);

    const inputProps = {
      slides,
      template: id,
      subtitleStyle: "snap" as const,
      transition: "fade" as const,
      bgColor: "#000000",
      bgmUrl: "",
      bgmVolume: 0,
    };

    const composition = await selectComposition({
      serveUrl: bundled,
      id: "ShortsVideo",
      inputProps,
    });

    await renderMedia({
      composition,
      serveUrl: bundled,
      codec: "h264",
      outputLocation: outputPath,
      inputProps,
      concurrency: 2,
      chromiumOptions: { gl: "angle" },
    });
  }

  console.log(`\nDone! ${TEMPLATES.length} videos saved to ${OUT_DIR}`);
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
