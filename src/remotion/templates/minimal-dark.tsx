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
          filter: "brightness(0.6)",
          opacity,
        }} />
      ) : (
        <AbsoluteFill style={{ background: "linear-gradient(160deg, #0d0d0d 0%, #1a1a2e 100%)" }} />
      )}

      {/* Subtle top vignette */}
      <AbsoluteFill style={{ background: "linear-gradient(to bottom, rgba(0,0,0,0.3) 0%, transparent 40%, transparent 65%, rgba(0,0,0,0.45) 100%)" }} />

      {/* Thin horizontal rule above text */}
      <div style={{
        position: "absolute",
        bottom: 240,
        left: "50%",
        transform: "translateX(-50%)",
        width: interpolate(frame, [10, 35], [0, 180], { extrapolateLeft: "clamp", extrapolateRight: "clamp" }),
        height: 1,
        backgroundColor: "rgba(255,255,255,0.35)",
      }} />

      <SubtitleRenderer
        text={text}
        style={subtitleStyle as SubtitleStyle}
        fontSize={subtitleFontSize || 52}
        strokeWidth={0}
        color={subtitleColor || "rgba(255,255,255,0.92)"}
        position={subtitlePosition || "bottom"}
        delaySec={subtitleDelay}
        rotation={subtitleRotation}
        pixelY={subtitlePixelY}
      />
    </AbsoluteFill>
  );
};
