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
  slideIndex, subtitleDelay, subtitleRotation, subtitlePixelY,
}) => {
  const frame = useCurrentFrame();
  const { durationInFrames } = useVideoConfig();

  const scale = interpolate(frame, [0, durationInFrames], [1.0, 1.06], { extrapolateRight: "clamp" });
  const hueShift = interpolate(frame, [0, durationInFrames], [0, 30], { extrapolateRight: "clamp" });

  return (
    <AbsoluteFill style={{ backgroundColor: "#1a0040", overflow: "hidden" }}>
      {imageUrl ? (
        <>
          {/* Desaturated base layer */}
          <Img src={imageUrl} style={{
            width: "100%", height: "100%", objectFit: "cover",
            transform: `scale(${scale})`,
            filter: "grayscale(1) contrast(1.05) brightness(0.95)",
          }} />
          {/* Duotone color overlay using mix-blend-mode */}
          <AbsoluteFill style={{
            background: `linear-gradient(135deg, hsl(${260 + hueShift}, 90%, 30%) 0%, hsl(${190 + hueShift}, 100%, 35%) 100%)`,
            mixBlendMode: "multiply",
          }} />
          {/* Lighten the shadows */}
          <AbsoluteFill style={{
            background: "linear-gradient(135deg, rgba(80,0,160,0.4) 0%, rgba(0,180,200,0.4) 100%)",
            mixBlendMode: "screen",
          }} />
        </>
      ) : (
        <AbsoluteFill style={{ background: "linear-gradient(135deg, #1a0040 0%, #003355 100%)" }} />
      )}

      {/* Vignette */}
      <AbsoluteFill style={{ background: "radial-gradient(ellipse at center, transparent 65%, rgba(0,0,0,0.35) 100%)" }} />

      {/* Bottom gradient for legibility */}
      <AbsoluteFill style={{ background: "linear-gradient(transparent 60%, rgba(0,0,0,0.4) 100%)" }} />

      <SubtitleRenderer
        text={text}
        style={subtitleStyle as SubtitleStyle}
        fontSize={subtitleFontSize || 62}
        strokeWidth={12}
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
