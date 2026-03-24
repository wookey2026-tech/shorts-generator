import React from "react";
import { Composition } from "remotion";
import { ShortsVideo } from "./ShortsVideo";

const defaultSlides = Array.from({ length: 5 }, (_, i) => ({
  imageUrl: "",
  text: `장면 ${i + 1}`,
  prompt: "",
  durationSec: 3,
}));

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
        template: "capcut-bold" as const,
        subtitleStyle: "snap" as const,
        transition: "fade" as const,
        bgColor: "#000000",
        bgmUrl: "",
        bgmVolume: 0.15,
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
