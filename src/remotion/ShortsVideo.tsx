import React from "react";
import { AbsoluteFill, Audio, Sequence, interpolate, useVideoConfig } from "remotion";
import { TransitionSeries, springTiming } from "@remotion/transitions";
import { fade } from "@remotion/transitions/fade";
import { slide } from "@remotion/transitions/slide";
import { wipe } from "@remotion/transitions/wipe";
import { flip } from "@remotion/transitions/flip";
import { clockWipe } from "@remotion/transitions/clock-wipe";
import { SlideCapcutBold } from "./templates/capcut-bold";
import { SlideCanvaClean } from "./templates/canva-clean";
import { SlideNewsFlash } from "./templates/news-flash";
import { SlideCinematic } from "./templates/cinematic";
import { SlideFullText } from "./templates/full-text";
import { SlideFilmstrip } from "./templates/filmstrip";
import { SlidePolaroid } from "./templates/polaroid";
import { SlideRetroVhs } from "./templates/retro-vhs";
import { SlideMagazine } from "./templates/magazine";
import { SlideGradientWave } from "./templates/gradient-wave";
import { SlideMinimalDark } from "./templates/minimal-dark";
import { SlideQuote } from "./templates/quote";
import { SlideSpotlight } from "./templates/spotlight";
import { SlideVintage } from "./templates/vintage";
import { SlideNeonCity } from "./templates/neon-city";
import { SlidePaper } from "./templates/paper";
import { SlideComic } from "./templates/comic";
import { SlideMinimalWhite } from "./templates/minimal-white";
import { SlideTypewriter } from "./templates/typewriter";
import { SlideBokeh } from "./templates/bokeh";
import { SlideStarwarsCrawl } from "./templates/starwars-crawl";
import { SlideCube3D } from "./templates/cube-3d";
import { SlideParticleText } from "./templates/particle-text";
import type { ShortsProps, TemplateId, TransitionId, EffectId } from "./types";
import { EffectRenderer } from "./effects/EffectRenderer";

const TRANSITION_FRAMES = 15;

// eslint-disable-next-line @typescript-eslint/no-explicit-any
function getTransitionPresentation(id: TransitionId): any {
  switch (id) {
    case "fade": return fade();
    case "slide-right": return slide({ direction: "from-right" });
    case "slide-left": return slide({ direction: "from-left" });
    case "slide-up": return slide({ direction: "from-top" });
    case "slide-down": return slide({ direction: "from-bottom" });
    case "wipe-right": return wipe({ direction: "from-right" });
    case "wipe-left": return wipe({ direction: "from-left" });
    case "wipe-up": return wipe({ direction: "from-top" });
    case "wipe-down": return wipe({ direction: "from-bottom" });
    case "flip-right": return flip({ direction: "from-right" });
    case "flip-left": return flip({ direction: "from-left" });
    case "flip-up": return flip({ direction: "from-top" });
    case "flip-down": return flip({ direction: "from-bottom" });
    case "clock-wipe": return clockWipe({ width: 1080, height: 1920 });
    case "iris": return clockWipe({ width: 1080, height: 1920 });
    case "cube-right": return flip({ direction: "from-right" });
    case "cube-left": return flip({ direction: "from-left" });
    case "dissolve": return fade();
    case "zoom-in": return fade();
    case "zoom-out": return fade();
    default: return fade();
  }
}

const templateComponents: Record<TemplateId, React.FC<{
  imageUrl: string;
  videoUrl?: string;
  text: string;
  subtitleStyle: string;
  prompt?: string;
  subtitleFontSize?: number;
  subtitleColor?: string;
  subtitlePosition?: "bottom" | "center" | "top";
  slideIndex?: number;
  subtitleDelay?: number;
  subtitleRotation?: number;
  subtitlePixelY?: number | null;
  subtitlePixelX?: number | null;
  subtitleEditMode?: boolean;
  onSubtitleMove?: (x: number, y: number) => void;
  onSubtitleResize?: (fontSize: number) => void;
  onSubtitleRotate?: (deg: number) => void;
}>> = {
  "capcut-bold": SlideCapcutBold,
  "canva-clean": SlideCanvaClean,
  "news-flash": SlideNewsFlash,
  "cinematic": SlideCinematic,
  "full-text": SlideFullText,
  "filmstrip": SlideFilmstrip,
  "polaroid": SlidePolaroid,
  "retro-vhs": SlideRetroVhs,
  "magazine": SlideMagazine,
  "gradient-wave": SlideGradientWave,
  "minimal-dark": SlideMinimalDark,
  "quote": SlideQuote,
  "spotlight": SlideSpotlight,
  "vintage": SlideVintage,
  "neon-city": SlideNeonCity,
  "paper": SlidePaper,
  "comic": SlideComic,
  "minimal-white": SlideMinimalWhite,
  "typewriter": SlideTypewriter,
  "bokeh": SlideBokeh,
  "starwars-crawl": SlideStarwarsCrawl,
  "cube-3d": SlideCube3D,
  "particle-text": SlideParticleText,
};

export const ShortsVideo: React.FC<ShortsProps> = ({
  slides,
  template,
  subtitleStyle,
  transition,
  effect,
  bgColor,
  bgmUrl,
  bgmVolume,
  subtitleFontSize,
  subtitleColor,
  subtitlePosition,
  subtitleDelay,
  subtitleRotation,
  subtitlePixelY,
  editMode,
  editSlideIndex,
  onSubtitleMove,
  onSubtitleResize,
}) => {
  const SlideComponent = templateComponents[template];
  const { fps, durationInFrames } = useVideoConfig();
  const presentation = getTransitionPresentation(transition || "fade");

  return (
    <AbsoluteFill style={{ backgroundColor: bgColor }}>
      {bgmUrl && (
        <Sequence from={0} durationInFrames={durationInFrames}>
          <Audio
            src={bgmUrl}
            loop
            endAt={durationInFrames}
            volume={(f) => {
              const fadeIn = interpolate(f, [0, fps], [0, bgmVolume], { extrapolateRight: "clamp" });
              const fadeOut = interpolate(f, [durationInFrames - fps * 2, durationInFrames], [bgmVolume, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
              return Math.min(fadeIn, fadeOut);
            }}
          />
        </Sequence>
      )}
      {/* Per-slide TTS audio - each wrapped in Sequence for correct timing */}
      {slides.map((s, i) => {
        if (!s.ttsUrl) return null;
        const startFrame = slides
          .slice(0, i)
          .reduce((acc, prev) => acc + Math.round(prev.durationSec * fps), 0) -
          TRANSITION_FRAMES * Math.min(i, slides.length - 1);
        const slideDur = Math.round(s.durationSec * fps);
        return (
          <Sequence key={`tts-${i}`} from={Math.max(0, startFrame)} durationInFrames={slideDur}>
            <Audio src={s.ttsUrl} volume={1} />
          </Sequence>
        );
      })}
      <TransitionSeries>
        {slides.map((s, i) => {
          const dur = Math.round(s.durationSec * fps);
          return (
            <React.Fragment key={i}>
              <TransitionSeries.Sequence durationInFrames={dur}>
                <EffectRenderer effectId={effect || "none"}>
                  <SlideComponent
                    imageUrl={s.imageUrl}
                    videoUrl={s.videoUrl}
                    text={s.text}
                    subtitleStyle={subtitleStyle}
                    prompt={s.prompt}
                    subtitleFontSize={s.subtitleFontSize ?? subtitleFontSize}
                    subtitleColor={s.subtitleColor ?? subtitleColor}
                    subtitlePosition={subtitlePosition}
                    slideIndex={i}
                    subtitleDelay={subtitleDelay}
                    subtitleRotation={subtitleRotation}
                    subtitlePixelY={s.subtitleY != null && s.subtitleY >= 0 ? s.subtitleY : subtitlePixelY}
                    subtitlePixelX={s.subtitleX != null && s.subtitleX !== 540 ? s.subtitleX : undefined}
                    subtitleEditMode={editMode && editSlideIndex === i}
                    onSubtitleMove={onSubtitleMove}
                    onSubtitleResize={onSubtitleResize}
                  />
                </EffectRenderer>
              </TransitionSeries.Sequence>
              {i < slides.length - 1 && (
                <TransitionSeries.Transition
                  presentation={presentation}
                  timing={springTiming({ config: { damping: 200, stiffness: 100 }, durationInFrames: TRANSITION_FRAMES })}
                />
              )}
            </React.Fragment>
          );
        })}
      </TransitionSeries>
    </AbsoluteFill>
  );
};
