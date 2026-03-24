import React from "react";
import { AbsoluteFill, Audio, interpolate, useVideoConfig } from "remotion";
import { TransitionSeries, springTiming } from "@remotion/transitions";
import { fade } from "@remotion/transitions/fade";
import { slide } from "@remotion/transitions/slide";
import { wipe } from "@remotion/transitions/wipe";
import { SlideCapcutBold } from "./templates/capcut-bold";
import { SlideCanvaClean } from "./templates/canva-clean";
import { SlideNewsFlash } from "./templates/news-flash";
import { SlideCinematic } from "./templates/cinematic";
import { SlideFullText } from "./templates/full-text";
import { SlideSplitScreen } from "./templates/split-screen";
import { SlidePolaroid } from "./templates/polaroid";
import { SlideRetroVhs } from "./templates/retro-vhs";
import { SlideMagazine } from "./templates/magazine";
import { SlideGradientWave } from "./templates/gradient-wave";
import type { ShortsProps, TemplateId } from "./types";

const TRANSITION_FRAMES = 15;

// eslint-disable-next-line @typescript-eslint/no-explicit-any
const transitionCycle: any[] = [
  fade(),
  slide({ direction: "from-right" }),
  wipe({ direction: "from-left" }),
  fade(),
  slide({ direction: "from-bottom" }),
];

const templateComponents: Record<TemplateId, React.FC<{ imageUrl: string; text: string; subtitleStyle: string }>> = {
  "capcut-bold": SlideCapcutBold,
  "canva-clean": SlideCanvaClean,
  "news-flash": SlideNewsFlash,
  "cinematic": SlideCinematic,
  "full-text": SlideFullText,
  "split-screen": SlideSplitScreen,
  "polaroid": SlidePolaroid,
  "retro-vhs": SlideRetroVhs,
  "magazine": SlideMagazine,
  "gradient-wave": SlideGradientWave,
};

export const ShortsVideo: React.FC<ShortsProps> = ({
  slides, template, subtitleStyle, bgColor, bgmUrl, bgmVolume,
}) => {
  const SlideComponent = templateComponents[template];
  const { fps, durationInFrames } = useVideoConfig();

  return (
    <AbsoluteFill style={{ backgroundColor: bgColor }}>
      {bgmUrl && (
        <Audio
          src={bgmUrl}
          loop
          volume={(f) => {
            const fadeIn = interpolate(f, [0, fps], [0, bgmVolume], { extrapolateRight: "clamp" });
            const fadeOut = interpolate(f, [durationInFrames - fps * 2, durationInFrames], [bgmVolume, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
            return Math.min(fadeIn, fadeOut);
          }}
        />
      )}
      <TransitionSeries>
        {slides.map((s, i) => {
          const dur = Math.round(s.durationSec * fps);
          return (
            <React.Fragment key={i}>
              <TransitionSeries.Sequence durationInFrames={dur}>
                <SlideComponent imageUrl={s.imageUrl} text={s.text} subtitleStyle={subtitleStyle} />
              </TransitionSeries.Sequence>
              {i < slides.length - 1 && (
                <TransitionSeries.Transition
                  presentation={transitionCycle[i % transitionCycle.length]}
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
