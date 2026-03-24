import React from "react";
import { AbsoluteFill, Img, interpolate, useCurrentFrame, useVideoConfig } from "remotion";
import { SubtitleRenderer } from "../subtitles/SubtitleRenderer";
import type { SubtitleStyle } from "../types";

export const SlideDuotone: React.FC<{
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
  slideIndex = 0, subtitleDelay, subtitleRotation, subtitlePixelY,
}) => {
  const frame = useCurrentFrame();
  const { durationInFrames } = useVideoConfig();

  const scale = interpolate(frame, [0, durationInFrames], [1.0, 1.06], { extrapolateRight: "clamp" });

  // Light grayscale levels per slide — keeps image recognizable
  const grayscaleLevels = [0.6, 0.4, 0.7, 0.5, 0.3];
  const grayscale = grayscaleLevels[slideIndex % grayscaleLevels.length];

  return (
    <AbsoluteFill style={{ backgroundColor: "#1a0040", overflow: "hidden" }}>
      {/* Image with light grayscale — no mix-blend overlays */}
      {imageUrl ? (
        <Img src={imageUrl} style={{
          width: "100%", height: "100%", objectFit: "cover",
          transform: `scale(${scale})`,
          filter: `grayscale(${grayscale})`,
        }} />
      ) : (
        <AbsoluteFill style={{ background: "linear-gradient(135deg, #1a0040 0%, #003355 100%)" }} />
      )}

      <SubtitleRenderer
        text={text}
        style={subtitleStyle as SubtitleStyle}
        fontSize={subtitleFontSize || 62}
        strokeWidth={14}
        color={subtitleColor || "#fff"}
        strokeColor="rgba(0,0,0,0.9)"
        position={subtitlePosition || "bottom"}
        delaySec={subtitleDelay}
        rotation={subtitleRotation}
        pixelY={subtitlePixelY}
      />
    </AbsoluteFill>
  );
};
