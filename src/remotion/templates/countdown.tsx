import React from "react";
import { AbsoluteFill, Img, interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { SubtitleRenderer } from "../subtitles/SubtitleRenderer";
import type { SubtitleStyle } from "../types";

export const SlideCountdown: React.FC<{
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
  const { fps, durationInFrames } = useVideoConfig();

  // Extract a number from text (first digit sequence found), fallback to 3
  const match = text.match(/\d+/);
  const countNum = match ? parseInt(match[0], 10) % 100 : 3;

  const sp = spring({ frame: frame - 2, fps, config: { damping: 60, stiffness: 60, mass: 1.2 } });
  const numScale = interpolate(sp, [0, 1], [2.5, 1]);
  const numOpacity = interpolate(sp, [0, 0.05], [0, 1]);

  const textOpacity = interpolate(frame, [18, 32], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const textY = interpolate(frame, [18, 32], [40, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });

  const bgScale = interpolate(frame, [0, durationInFrames], [1.0, 1.08], { extrapolateRight: "clamp" });

  return (
    <AbsoluteFill style={{ backgroundColor: "#0a0a0a", overflow: "hidden" }}>
      {imageUrl ? (
        <Img src={imageUrl} style={{
          width: "100%", height: "100%", objectFit: "cover",
          transform: `scale(${bgScale})`,
          filter: "brightness(0.55) contrast(1.05)",
        }} />
      ) : (
        <AbsoluteFill style={{ background: "linear-gradient(180deg, #0a0a0a 0%, #1c0a2e 100%)" }} />
      )}

      {/* Radial burst behind number */}
      <AbsoluteFill style={{
        background: `radial-gradient(circle at 50% 45%, rgba(255,60,0,0.22) 0%, transparent 60%)`,
        opacity: numOpacity,
      }} />

      {/* Large background number */}
      <AbsoluteFill style={{ display: "flex", alignItems: "center", justifyContent: "center" }}>
        <div style={{
          fontSize: 520,
          fontWeight: 900,
          fontFamily: "'Inter', 'Arial Black', sans-serif",
          color: "rgba(255,255,255,0.07)",
          lineHeight: 1,
          transform: `scale(${numScale})`,
          userSelect: "none",
        }}>
          {countNum}
        </div>
      </AbsoluteFill>

      {/* Foreground number */}
      <AbsoluteFill style={{ display: "flex", alignItems: "center", justifyContent: "center", marginTop: -100 }}>
        <div style={{
          fontSize: 260,
          fontWeight: 900,
          fontFamily: "'Inter', 'Arial Black', sans-serif",
          color: "#ff3c00",
          lineHeight: 1,
          transform: `scale(${numScale})`,
          opacity: numOpacity,
          textShadow: "0 0 40px rgba(255,60,0,0.6), 0 0 80px rgba(255,60,0,0.3)",
          WebkitTextStroke: "4px rgba(255,120,0,0.4)",
        }}>
          {countNum}
        </div>
      </AbsoluteFill>

      {/* Overlaid text handled by SubtitleRenderer */}
      <div style={{ opacity: textOpacity, transform: `translateY(${textY}px)`, position: "relative", width: "100%", height: "100%" }}>
        <SubtitleRenderer
          text={text}
          style={subtitleStyle as SubtitleStyle}
          fontSize={subtitleFontSize || 60}
          color={subtitleColor || "#fff"}
          strokeWidth={16}
          position={subtitlePosition || "bottom"}
          delaySec={subtitleDelay}
          rotation={subtitleRotation}
          pixelY={subtitlePixelY}
        />
      </div>
    </AbsoluteFill>
  );
};
