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

type Task = {
  name: string;
  props: Record<string, unknown>;
  output: string;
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
    });
  }

  // 2) Video effects × default template(capcut-bold)
  for (const e of EFFECTS) {
    tasks.push({
      name: `effect-${e}`,
      props: { ...baseProps, effect: e },
      output: path.join(OUT_DIR, `effect-${e}.png`),
    });
  }

  // 3) Subtitle styles × default template(capcut-bold)
  for (const s of SUBTITLES) {
    tasks.push({
      name: `subtitle-${s}`,
      props: { ...baseProps, subtitleStyle: s },
      output: path.join(OUT_DIR, `subtitle-${s}.png`),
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
      frame: 15,
      inputProps: task.props,
    });
  }

  console.log(`\nDone! ${tasks.length} screenshots saved to ${OUT_DIR}`);
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
