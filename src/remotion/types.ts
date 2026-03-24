export type Slide = {
  imageUrl: string;
  text: string;
  prompt: string;
  durationSec: number;
};

export type TemplateId =
  | "capcut-bold"
  | "canva-clean"
  | "news-flash"
  | "cinematic"
  | "full-text"
  | "split-screen"
  | "polaroid"
  | "retro-vhs"
  | "magazine"
  | "gradient-wave";

export type SubtitleStyle =
  | "snap" | "typing" | "bounce" | "highlight" | "fade"
  | "glow" | "neon" | "shake" | "pop" | "slide-left"
  | "slide-right" | "slide-up" | "wave" | "blur-in"
  | "color-shift" | "outline-pulse" | "rotate-in"
  | "glitch" | "karaoke" | "split";

export type ShortsProps = {
  slides: Slide[];
  template: TemplateId;
  subtitleStyle: SubtitleStyle;
  bgColor: string;
  bgmUrl: string;
  bgmVolume: number;
};
