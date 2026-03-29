import path from "node:path";
import fs from "node:fs";
import { bundle } from "@remotion/bundler";
import { renderMedia, selectComposition } from "@remotion/renderer";

const ROOT = process.cwd();
const OUT_DIR = path.join(ROOT, "out", "videos");
const ENTRY = path.join(ROOT, "src", "remotion", "index.ts");

// 20 video effects (excluding "none")
const EFFECTS: { id: string; label: string }[] = [
  { id: "blur", label: "블러 효과" },
  { id: "dreamy", label: "몽환적 효과" },
  { id: "grayscale", label: "흑백 효과" },
  { id: "sepia", label: "세피아 효과" },
  { id: "flash-key", label: "플래시 키 효과" },
  { id: "zoom-blur", label: "줌 블러 효과" },
  { id: "y2k", label: "Y2K 효과" },
  { id: "pink-alert", label: "핑크 알럿 효과" },
  { id: "rgb-glitch", label: "RGB 글리치 효과" },
  { id: "chromatic-aberration", label: "색수차 효과" },
  { id: "vignette", label: "비네팅 효과" },
  { id: "scanlines", label: "스캔라인 효과" },
  { id: "film-grain", label: "필름 그레인 효과" },
  { id: "cross-split", label: "크로스 분할 효과" },
  { id: "nine-split", label: "9분할 효과" },
  { id: "mirror", label: "미러 효과" },
  { id: "shake", label: "흔들림 효과" },
  { id: "invert-flash", label: "반전 플래시 효과" },
  { id: "pulse-glitch", label: "펄스 글리치 효과" },
  { id: "light-leak", label: "빛샘 효과" },
];

const TEST_IMAGES = [1, 2, 3, 4, 5].map(
  (n) => `/public/test-images/${n}.jpg`,
);

function makeSlides(label: string) {
  return TEST_IMAGES.map((imageUrl) => ({
    imageUrl,
    text: label,
    prompt: "",
    durationSec: 3,
  }));
}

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

  console.log(`\nRendering ${EFFECTS.length} effect videos (5 slides x 3s = 15s each)...\n`);

  for (let i = 0; i < EFFECTS.length; i++) {
    const { id, label } = EFFECTS[i];
    const tag = `[${String(i + 1).padStart(2)}/${EFFECTS.length}]`;
    const outputPath = path.join(OUT_DIR, `effect-${id}.mp4`);

    const props = {
      ...baseProps,
      effect: id,
      slides: makeSlides(label),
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
      concurrency: 2,
    });

    console.log(`     -> ${outputPath}`);
  }

  console.log(`\nDone! ${EFFECTS.length} videos saved to ${OUT_DIR}`);
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
