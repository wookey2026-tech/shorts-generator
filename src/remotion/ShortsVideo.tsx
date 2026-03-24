import React from "react";
import { AbsoluteFill } from "remotion";
import { TransitionSeries, springTiming } from "@remotion/transitions";
import { fade } from "@remotion/transitions/fade";
import { slide } from "@remotion/transitions/slide";
import { wipe } from "@remotion/transitions/wipe";
import { SlideCapcutBold } from "./templates/capcut-bold";
import { SlideCanvaClean } from "./templates/canva-clean";
import { SlideNewsFlash } from "./templates/news-flash";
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

const templateComponents: Record<TemplateId, React.FC<{ imageUrl: string; text: string }>> = {
  "capcut-bold": SlideCapcutBold,
  "canva-clean": SlideCanvaClean,
  "news-flash": SlideNewsFlash,
};

export const ShortsVideo: React.FC<ShortsProps> = ({ slides, template, bgColor }) => {
  const SlideComponent = templateComponents[template];
  const fps = 30;

  return (
    <AbsoluteFill style={{ backgroundColor: bgColor }}>
      <TransitionSeries>
        {slides.map((s, i) => {
          const durationInFrames = Math.round(s.durationSec * fps);
          return (
            <React.Fragment key={i}>
              <TransitionSeries.Sequence durationInFrames={durationInFrames}>
                <SlideComponent imageUrl={s.imageUrl} text={s.text} />
              </TransitionSeries.Sequence>
              {i < slides.length - 1 && (
                <TransitionSeries.Transition
                  presentation={transitionCycle[i % transitionCycle.length]}
                  timing={springTiming({
                    config: { damping: 200, stiffness: 100 },
                    durationInFrames: TRANSITION_FRAMES,
                  })}
                />
              )}
            </React.Fragment>
          );
        })}
      </TransitionSeries>
    </AbsoluteFill>
  );
};
