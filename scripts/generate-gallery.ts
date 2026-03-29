import path from "node:path";
import fs from "node:fs";
import { bundle } from "@remotion/bundler";
import { renderStill, selectComposition } from "@remotion/renderer";

const ROOT = process.cwd();
const OUT_DIR = path.join(ROOT, "out", "gallery");
const ENTRY = path.join(ROOT, "src", "remotion", "index.ts");

// 23 templates
const TEMPLATES = [
  "capcut-bold", "canva-clean", "news-flash", "cinematic",
  "full-text", "filmstrip", "polaroid", "retro-vhs",
  "magazine", "gradient-wave", "minimal-dark", "quote",
  "spotlight", "vintage", "neon-city", "paper",
  "comic", "minimal-white", "typewriter", "bokeh",
  "starwars-crawl", "cube-3d", "particle-text",
];

// 20 video effects (excluding "none")
const EFFECTS = [
  "blur", "dreamy", "grayscale", "sepia",
  "flash-key", "zoom-blur", "y2k", "pink-alert", "rgb-glitch",
  "chromatic-aberration", "vignette", "scanlines", "film-grain",
  "cross-split", "nine-split", "mirror", "shake", "invert-flash",
  "pulse-glitch", "light-leak",
];

// 20 subtitle styles
const SUBTITLES = [
  "snap", "typing", "bounce", "highlight", "fade",
  "glow", "neon", "shake", "pop", "slide-left",
  "slide-right", "slide-up", "wave", "blur-in",
  "color-shift", "outline-pulse", "rotate-in",
  "glitch", "karaoke", "split",
];

const baseProps = {
  slides: [
    { imageUrl: "", text: "효과 미리보기 테스트", prompt: "", durationSec: 3 },
  ],
  template: "capcut-bold" as const,
  subtitleStyle: "snap" as const,
  transition: "fade" as const,
  effect: "none" as const,
  bgColor: "#000000",
  bgmUrl: "",
  bgmVolume: 0,
};

// 20 transitions
const TRANSITIONS = [
  "fade", "slide-right", "slide-left", "slide-up", "slide-down",
  "wipe-right", "wipe-left", "wipe-up", "wipe-down",
  "flip-right", "flip-left", "flip-up", "flip-down",
  "clock-wipe", "iris", "cube-right", "cube-left",
  "dissolve", "zoom-in", "zoom-out",
];

type Task = {
  name: string;
  props: Record<string, unknown>;
  output: string;
  frame: number;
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

  const tasks: Task[] = [];

  // 1) Templates × default effect(none)
  for (const t of TEMPLATES) {
    tasks.push({
      name: `template-${t}`,
      props: { ...baseProps, template: t },
      output: path.join(OUT_DIR, `template-${t}.png`),
      frame: 15,
    });
  }

  // 2) Video effects × default template(capcut-bold)
  for (const e of EFFECTS) {
    tasks.push({
      name: `effect-${e}`,
      props: { ...baseProps, effect: e },
      output: path.join(OUT_DIR, `effect-${e}.png`),
      frame: 15,
    });
  }

  // 3) Subtitle styles × capcut-bold, frame 10
  for (const s of SUBTITLES) {
    tasks.push({
      name: `subtitle-${s}`,
      props: {
        ...baseProps,
        subtitleStyle: s,
        slides: [{ imageUrl: "", text: "자막효과 테스트", prompt: "", durationSec: 3 }],
      },
      output: path.join(OUT_DIR, `subtitle-${s}.png`),
      frame: 10,
    });
  }

  // 4) Transitions × capcut-bold 2 slides, frame 82 (midpoint of transition at ~75-90)
  for (const tr of TRANSITIONS) {
    tasks.push({
      name: `transition-${tr}`,
      props: {
        ...baseProps,
        transition: tr,
        slides: [
          { imageUrl: "", text: "슬라이드 1", prompt: "", durationSec: 3 },
          { imageUrl: "", text: "슬라이드 2", prompt: "", durationSec: 3 },
        ],
      },
      output: path.join(OUT_DIR, `transition-${tr}.png`),
      frame: 75,
    });
  }

  console.log(`Rendering ${tasks.length} screenshots...\n`);

  for (let i = 0; i < tasks.length; i++) {
    const task = tasks[i];
    const label = `[${String(i + 1).padStart(2)}/${tasks.length}]`;
    console.log(`${label} ${task.name}`);

    const composition = await selectComposition({
      serveUrl: bundled,
      id: "ShortsVideo",
      inputProps: task.props,
    });

    await renderStill({
      composition,
      serveUrl: bundled,
      output: task.output,
      frame: task.frame,
      inputProps: task.props,
    });
  }

  console.log(`\nDone! ${tasks.length} screenshots saved to ${OUT_DIR}`);
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
