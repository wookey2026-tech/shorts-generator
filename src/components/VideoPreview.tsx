"use client";

import React, { useMemo } from "react";
import { Player } from "@remotion/player";
import { ShortsVideo } from "@/remotion/ShortsVideo";
import type { Slide, TemplateId } from "@/remotion/types";

type Props = {
  slides: Slide[];
  template: TemplateId;
};

const TRANSITION_FRAMES = 15;

export default function VideoPreview({ slides, template }: Props) {
  const inputProps = useMemo(
    () => ({ slides, template, bgColor: "#000000" }),
    [slides, template]
  );

  const durationInFrames = useMemo(() => {
    const fps = 30;
    const total =
      slides.reduce((acc, s) => acc + s.durationSec * fps, 0) -
      TRANSITION_FRAMES * Math.max(0, slides.length - 1);
    return Math.max(30, Math.round(total));
  }, [slides]);

  return (
    <Player
      component={ShortsVideo}
      inputProps={inputProps}
      durationInFrames={durationInFrames}
      fps={30}
      compositionWidth={1080}
      compositionHeight={1920}
      style={{ width: "100%", aspectRatio: "9/16" }}
      controls
      loop
      autoPlay={false}
    />
  );
}
