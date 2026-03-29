import path from "node:path";
import fs from "node:fs";
import { bundle } from "@remotion/bundler";
import { renderMedia, selectComposition } from "@remotion/renderer";

const ROOT = process.cwd();
const OUT_DIR = path.join(ROOT, "out", "videos");
const ENTRY = path.join(ROOT, "src", "remotion", "index.ts");
const templates = process.argv.slice(2);
if (!templates.length) { console.log("No templates"); process.exit(0); }

const CAPTIONS = ["오늘의 커피 꿀조합","여행의 시작","맛있는 레시피","일상 브이로그","꿀팁 대방출"];
const slides = Array.from({length:5},(_,i)=>({imageUrl:`/public/test-images/${i+1}.jpg`,text:CAPTIONS[i],prompt:"",durationSec:3}));

async function main() {
  fs.mkdirSync(OUT_DIR, {recursive:true});
  console.log("Bundling...");
  const bundled = await bundle({entryPoint:ENTRY, publicDir:path.join(ROOT,"public"), webpackOverride:(c)=>{c.resolve=c.resolve||{};c.resolve.alias={...(c.resolve.alias||{}),"@":path.resolve(ROOT,"src")};return c;}});
  for(const tpl of templates){
    console.log("Rendering: "+tpl);
    const outputPath=path.join(OUT_DIR,"template-"+tpl+".mp4");
    const inputProps={slides,template:tpl,subtitleStyle:"snap" as const,transition:"fade" as const,bgColor:"#000000",bgmUrl:"",bgmVolume:0};
    const composition=await selectComposition({serveUrl:bundled,id:"ShortsVideo",inputProps});
    await renderMedia({composition,serveUrl:bundled,codec:"h264",outputLocation:outputPath,inputProps,concurrency:1,chromiumOptions:{gl:"angle"}});
    console.log("Done: "+tpl);
  }
}
main().catch(e=>{console.error(e);process.exit(1)});
