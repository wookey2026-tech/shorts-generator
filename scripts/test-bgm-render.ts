import path from "node:path";
import { bundle } from "@remotion/bundler";
import { renderMedia, selectComposition } from "@remotion/renderer";

const ROOT = "/home/daniel/shorts-generator";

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

  const composition = await selectComposition({
    serveUrl: bundled,
    id: "ShortsVideo",
    inputProps: {
      slides: [
        { imageUrl: "/public/test-images/1.jpg", text: "오늘의 커피 꿀조합", prompt: "", durationSec: 3 },
        { imageUrl: "/public/test-images/2.jpg", text: "바닐라 시럽 추가", prompt: "", durationSec: 3 },
        { imageUrl: "/public/test-images/3.jpg", text: "오트밀크를 넣으면", prompt: "", durationSec: 3 },
        { imageUrl: "/public/test-images/4.jpg", text: "완벽한 라떼 완성", prompt: "", durationSec: 3 },
        { imageUrl: "/public/test-images/5.jpg", text: "꼭 해보세요!", prompt: "", durationSec: 3 },
      ],
      template: "capcut-bold",
      subtitleStyle: "snap",
      transition: "fade",
      bgColor: "#000000",
      bgmUrl: "/public/test-images/bgm.mp3",
      bgmVolume: 0.15,
    },
  });

  console.log("Rendering with BGM...");
  await renderMedia({
    composition,
    serveUrl: bundled,
    codec: "h264",
    outputLocation: path.join(ROOT, "out/videos/test-bgm-full.mp4"),
  });

  console.log("DONE: test-bgm-full.mp4");
}

main().catch(e => { console.error(e); process.exit(1); });
