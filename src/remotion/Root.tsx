import React from "react";
import { Composition } from "remotion";
import { ShortsVideo } from "./ShortsVideo";
import type { ShortsProps } from "./types";

const defaultSlides = [
  { imageUrl: "", text: "첫 번째 장면", durationSec: 3 },
  { imageUrl: "", text: "두 번째 장면", durationSec: 3 },
  { imageUrl: "", text: "세 번째 장면", durationSec: 3 },
  { imageUrl: "", text: "네 번째 장면", durationSec: 3 },
  { imageUrl: "", text: "다섯 번째 장면", durationSec: 3 },
];

export const RemotionRoot: React.FC = () => {
  return (
    <Composition
      id="ShortsVideo"
      component={ShortsVideo}
      durationInFrames={450}
      fps={30}
      width={1080}
      height={1920}
      defaultProps={{
        slides: defaultSlides,
        template: "capcut-bold",
        bgColor: "#000000",
      }}
      calculateMetadata={({ props }) => {
        const fps = 30;
        const transitionFrames = 15;
        const totalFrames =
          props.slides.reduce((acc, s) => acc + s.durationSec * fps, 0) -
          transitionFrames * Math.max(0, props.slides.length - 1);
        return { durationInFrames: Math.max(30, Math.round(totalFrames)), fps };
      }}
    />
  );
};
