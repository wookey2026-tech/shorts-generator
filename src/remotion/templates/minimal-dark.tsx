import React from "react";
import { AbsoluteFill, Img, interpolate, useCurrentFrame, useVideoConfig } from "remotion";
import { SubtitleRenderer } from "../subtitles/SubtitleRenderer";
import type { SubtitleStyle } from "../types";

export const SlideMinimalDark: React.FC<{
  imageUrl: string;
  text: string;
  subtitleStyle: string;
  subtitleFontSize?: number;
  subtitleColor?: string;
  subtitlePosition?: "bottom" | "center" | "top";
  slideIndex?: number;
  subtitleDelay?: number;
  subtitleRotation?: number;
  subtitlePixelY?: number | null;
}> = ({
  imageUrl, text, subtitleStyle, subtitleFontSize, subtitleColor, subtitlePosition,
  slideIndex, subtitleDelay, subtitleRotation, subtitlePixelY,
}) => {
  const frame = useCurrentFrame();
  const { durationInFrames } = useVideoConfig();

  const opacity = interpolate(frame, [0, 20], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const scale = interpolate(frame, [0, durationInFrames], [1.0, 1.04], { extrapolateRight: "clamp" });

  return (
    <AbsoluteFill style={{ backgroundColor: "#0d0d0d", overflow: "hidden" }}>
      {imageUrl ? (
        <Img src={imageUrl} style={{
          width: "100%", height: "100%", objectFit: "cover",
          transform: `scale(${scale})`,
          opacity,
        }} />
      ) : (
        <AbsoluteFill style={{ background: "linear-gradient(160deg, #0d0d0d 0%, #1a1a2e 100%)" }} />
      )}

      {/* Subtle bottom gradient only - 20% opacity */}
      <div style={{
        position: "absolute",
        bottom: 0, left: 0, right: 0,
        height: "40%",
        background: "linear-gradient(to top, rgba(0,0,0,0.20) 0%, transparent 100%)",
      }} />

      <SubtitleRenderer
        text={text}
        style={subtitleStyle as SubtitleStyle}
        fontSize={72}
        color="#fff"
        position="bottom"
        fontFamily="'Pretendard Variable', 'Pretendard', sans-serif"
        strokeWidth={0}
        slideIndex={slideIndex}
        delaySec={subtitleDelay}
        rotation={subtitleRotation}
        pixelY={subtitlePixelY}
      />
    </AbsoluteFill>
  );
};
