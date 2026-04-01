export type Slide = {
  imageUrl: string;
  videoUrl?: string;
  text: string;
  prompt: string;
  durationSec: number;
  ttsUrl?: string;
  subtitleX?: number;
  subtitleY?: number;
  subtitleFontSize?: number;
  subtitleColor?: string;
};

export type TemplateId =
  | "capcut-bold" | "canva-clean" | "news-flash" | "cinematic"
  | "full-text" | "filmstrip" | "polaroid" | "retro-vhs"
  | "magazine" | "gradient-wave" | "minimal-dark" | "quote"
  | "spotlight" | "vintage" | "neon-city" | "paper"
  | "comic" | "minimal-white" | "typewriter" | "bokeh"
  | "starwars-crawl" | "cube-3d" | "particle-text";

export type SubtitleStyle =
  | "snap" | "typing" | "bounce" | "highlight" | "fade"
  | "glow" | "neon" | "shake" | "pop" | "slide-left"
  | "slide-right" | "slide-up" | "wave" | "blur-in"
  | "color-shift" | "outline-pulse" | "rotate-in"
  | "glitch" | "karaoke" | "split";

export type TransitionId =
  | "fade" | "slide-right" | "slide-left" | "slide-up" | "slide-down"
  | "wipe-right" | "wipe-left" | "wipe-up" | "wipe-down"
  | "flip-right" | "flip-left" | "flip-up" | "flip-down"
  | "clock-wipe" | "iris" | "cube-right" | "cube-left"
  | "dissolve" | "zoom-in" | "zoom-out";

export type EffectId =
  | "none" | "blur" | "dreamy" | "grayscale" | "sepia"
  | "flash-key" | "zoom-blur" | "pink-alert" | "rgb-glitch"
  | "chromatic-aberration" | "vignette" | "scanlines" | "film-grain"
  | "cross-split" | "nine-split" | "mirror" | "shake" | "invert-flash"
  | "pulse-glitch" | "light-leak";

export type ShortsProps = {
  slides: Slide[];
  template: TemplateId;
  subtitleStyle: SubtitleStyle;
  transition?: TransitionId;
  effect?: EffectId;
  bgColor: string;
  bgmUrl: string;
  bgmVolume: number;
  subtitleFontSize?: number;
  subtitleColor?: string;
  subtitlePosition?: "bottom" | "center" | "top";
  subtitleDelay?: number;
  subtitleRotation?: number;
  subtitlePixelY?: number | null;
  editMode?: boolean;
  editSlideIndex?: number;
  onSubtitleMove?: (x: number, y: number) => void;
  onSubtitleResize?: (fontSize: number) => void;
};
