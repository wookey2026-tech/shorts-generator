import path from "node:path";
import fs from "node:fs";
import { bundle } from "@remotion/bundler";
import { renderMedia, selectComposition } from "@remotion/renderer";

const ROOT = process.cwd();
const OUT_DIR = path.join(ROOT, "out", "videos");
const ENTRY = path.join(ROOT, "src", "remotion", "index.ts");

// 20 templates (Three.js 3개 제외: cube-3d, particle-text, starwars-crawl)
const TEMPLATES = [
  "capcut-bold", "canva-clean", "news-flash", "cinematic",
  "full-text", "filmstrip", "polaroid", "retro-vhs",
  "magazine", "gradient-wave", "minimal-dark", "quote",
  "spotlight", "vintage", "neon-city", "paper",
  "comic", "minimal-white", "typewriter", "bokeh",
];

const TEMPLATE_LABELS: Record<string, string> = {
  "capcut-bold": "캡컷볼드",
  "canva-clean": "캔바클린",
  "news-flash": "뉴스플래시",
  "cinematic": "시네마틱",
  "full-text": "풀텍스트",
  "filmstrip": "필름스트립",
  "polaroid": "폴라로이드",
  "retro-vhs": "레트로VHS",
  "magazine": "매거진",
  "gradient-wave": "네온글로우",
  "minimal-dark": "미니멀다크",
  "quote": "명언",
  "spotlight": "스포트라이트",
  "vintage": "빈티지",
  "neon-city": "네온시티",
  "paper": "카톡",
  "comic": "웹툰",
  "minimal-white": "미니멀화이트",
  "typewriter": "iOS알림",
  "bokeh": "보케",
};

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
    const tpl = TEMPLATES[i];
    const label = `[${String(i + 1).padStart(2)}/${TEMPLATES.length}]`;
    const outputPath = path.join(OUT_DIR, `template-${tpl}.mp4`);

    const displayName = TEMPLATE_LABELS[tpl] ?? tpl;
    console.log(`${label} ${displayName} (${tpl})`);

    const inputProps = {
      slides,
      template: tpl,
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
