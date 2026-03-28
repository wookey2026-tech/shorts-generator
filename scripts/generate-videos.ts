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

const CAPTIONS = [
  "오늘의 커피 꿀조합",
  "여행의 시작",
  "맛있는 레시피",
  "일상 브이로그",
  "꿀팁 대방출",
];

function makeSlides() {
  return Array.from({ length: 5 }, (_, i) => ({
    imageUrl: `http://localhost:3000/test-images/${i + 1}.jpg`,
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

    console.log(`${label} ${tpl}`);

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
      chromiumOptions: { gl: "angle" },
    });
  }

  console.log(`\nDone! ${TEMPLATES.length} videos saved to ${OUT_DIR}`);
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
