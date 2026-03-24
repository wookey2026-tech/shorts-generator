import React from "react";
import { AbsoluteFill, Img, interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { SubtitleRenderer } from "../subtitles/SubtitleRenderer";
import type { SubtitleStyle } from "../types";

export const SlideSport: React.FC<{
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
  const { fps, durationInFrames } = useVideoConfig();

  // Zoom in entrance
  const sp = spring({ frame: frame - 2, fps, config: { damping: 25, stiffness: 180, mass: 0.8 } });
  const scale = interpolate(sp, [0, 1], [1.3, 1]);

  // Shake on entrance
  const shakeX = frame < 12 ? Math.sin(frame * 3.5) * 10 * (1 - frame / 12) : 0;
  const shakeY = frame < 12 ? Math.cos(frame * 2.8) * 6 * (1 - frame / 12) : 0;

  const bgScale = interpolate(frame, [0, durationInFrames], [1.0, 1.06], { extrapolateRight: "clamp" });
  const textOpacity = interpolate(frame, [5, 16], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const textScale = interpolate(sp, [0, 1], [1.5, 1]);

  // Accent bar colors per slide
  const accentColors = ["#cc0000", "#ff6600", "#0066cc", "#cc0000", "#00aa44"];
  const accent = accentColors[slideIndex % accentColors.length];

  return (
    <AbsoluteFill style={{ backgroundColor: "#0d0d0d", overflow: "hidden" }}>
      {/* Full-screen image — minimal filter */}
      {imageUrl ? (
        <Img src={imageUrl} style={{
          width: "100%", height: "100%", objectFit: "cover",
          transform: `scale(${bgScale})`,
        }} />
      ) : (
        <AbsoluteFill style={{ background: "linear-gradient(160deg, #0d0d0d 0%, #1a0000 100%)" }} />
      )}

      {/* Top accent bar */}
      <div style={{
        position: "absolute",
        top: 0,
        left: 0,
        right: 0,
        height: 8,
        backgroundColor: accent,
        transform: `scaleX(${interpolate(sp, [0, 1], [0, 1])})`,
        transformOrigin: "left center",
      }} />

      {/* Bottom accent bar */}
      <div style={{
        position: "absolute",
        bottom: 0,
        left: 0,
        right: 0,
        height: 8,
        backgroundColor: accent,
        transform: `scaleX(${interpolate(sp, [0, 1], [0, 1])})`,
        transformOrigin: "right center",
      }} />

      {/* Subtitle with stroke for legibility */}
      <div style={{
        position: "absolute",
        inset: 0,
        opacity: textOpacity,
        transform: `scale(${textScale}) translate(${shakeX}px, ${shakeY}px)`,
      }}>
        <SubtitleRenderer
          text={text}
          style={subtitleStyle as SubtitleStyle}
          fontSize={subtitleFontSize || 78}
          color={subtitleColor || "#fff"}
          strokeWidth={16}
          strokeColor="rgba(0,0,0,0.9)"
          position={subtitlePosition || "bottom"}
          delaySec={subtitleDelay}
          rotation={subtitleRotation}
          pixelY={subtitlePixelY}
        />
      </div>
    </AbsoluteFill>
  );
};
