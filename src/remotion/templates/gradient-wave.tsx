import React from "react";
import { AbsoluteFill, Img, interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { SubtitleRenderer } from "../subtitles/SubtitleRenderer";
import type { SubtitleStyle } from "../types";

const NEON_COLORS = ["#00f5ff", "#ff00ff", "#39ff14", "#ff8c00", "#b829dd"];

export const SlideGradientWave: React.FC<{
  imageUrl: string;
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
}> = ({ imageUrl, text, subtitleStyle, subtitleFontSize, subtitleColor, subtitlePosition, slideIndex = 0, subtitleDelay, subtitleRotation, subtitlePixelY }) => {
  const frame = useCurrentFrame();
  const { fps, durationInFrames } = useVideoConfig();

  const neonColor = NEON_COLORS[slideIndex % NEON_COLORS.length];

  // Image: slow ken-burns zoom
  const imgScale = interpolate(frame, [0, durationInFrames], [1, 1.06], {
    extrapolateRight: "clamp",
  });

  // Frame spring entrance
  const frameProgress = spring({ frame, fps, config: { damping: 14, stiffness: 80, mass: 0.8 } });
  const frameScale = interpolate(frameProgress, [0, 1], [1.15, 1]);
  const frameOpacity = interpolate(frameProgress, [0, 1], [0, 1]);

  // Subtle glow pulse
  const pulse = interpolate(
    frame % 60,
    [0, 30, 60],
    [0.6, 1, 0.6],
    { extrapolateRight: "clamp" },
  );

  const inset = 32;

  return (
    <AbsoluteFill style={{ backgroundColor: "#0a0a14", overflow: "hidden" }}>
      {/* Fullscreen image */}
      {imageUrl ? (
        <Img
          src={imageUrl}
          style={{
            width: "100%",
            height: "100%",
            objectFit: "cover",
            transform: `scale(${imgScale})`,
          }}
        />
      ) : (
        <AbsoluteFill
          style={{
            background: `radial-gradient(ellipse at center, ${neonColor}22, #0a0a14)`,
          }}
        />
      )}

      {/* Neon rectangle frame */}
      <div
        style={{
          position: "absolute",
          top: inset,
          left: inset,
          right: inset,
          bottom: inset,
          border: `3px solid ${neonColor}`,
          borderRadius: 12,
          opacity: frameOpacity,
          transform: `scale(${frameScale})`,
          boxShadow: [
            `0 0 8px ${neonColor}`,
            `0 0 20px ${neonColor}${Math.round(pulse * 153).toString(16).padStart(2, "0")}`,
            `0 0 40px ${neonColor}${Math.round(pulse * 77).toString(16).padStart(2, "0")}`,
            `inset 0 0 12px ${neonColor}${Math.round(pulse * 102).toString(16).padStart(2, "0")}`,
            `inset 0 0 30px ${neonColor}${Math.round(pulse * 38).toString(16).padStart(2, "0")}`,
          ].join(", "),
          pointerEvents: "none" as const,
          zIndex: 2,
        }}
      />

      <SubtitleRenderer
        text={text}
        style={subtitleStyle as SubtitleStyle}
        fontSize={subtitleFontSize ?? 64}
        color={subtitleColor ?? "#fff"}
        position={subtitlePosition ?? "bottom"}
        fontFamily="'Pretendard Variable', 'Pretendard', sans-serif"
        strokeWidth={16}
        slideIndex={slideIndex}
        delaySec={subtitleDelay}
        rotation={subtitleRotation}
        pixelY={subtitlePixelY}
      />
    </AbsoluteFill>
  );
};
