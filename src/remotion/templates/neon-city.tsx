import React from "react";
import { AbsoluteFill, Img, interpolate, useCurrentFrame, useVideoConfig } from "remotion";
import { SubtitleRenderer } from "../subtitles/SubtitleRenderer";
import type { SubtitleStyle } from "../types";

export const SlideNeonCity: React.FC<{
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

  const scale = interpolate(frame, [0, durationInFrames], [1.0, 1.05], { extrapolateRight: "clamp" });
  // Scan line scrolling effect
  const scanY = (frame * 6) % 1920;
  // Neon flicker
  const flicker = frame < 10 ? (frame % 3 < 2 ? 1 : 0.4) : 1;
  // Subtle horizontal shift for a glitch feel
  const glitchX = frame % 45 === 0 ? 3 : 0;

  const neonPurple = "#bf00ff";
  const neonCyan = "#00f5ff";
  const pulse = 0.7 + Math.sin(frame * 0.12) * 0.3;

  return (
    <AbsoluteFill style={{ backgroundColor: "#040010", overflow: "hidden" }}>
      {imageUrl ? (
        <Img src={imageUrl} style={{
          width: "100%", height: "100%", objectFit: "cover",
          transform: `scale(${scale}) translateX(${glitchX}px)`,
          filter: "brightness(0.55) saturate(0.7) hue-rotate(200deg)",
        }} />
      ) : (
        <AbsoluteFill style={{ background: "linear-gradient(180deg, #040010 0%, #0a001a 60%, #000510 100%)" }} />
      )}

      {/* Scan lines overlay */}
      <AbsoluteFill style={{
        backgroundImage: "repeating-linear-gradient(0deg, transparent, transparent 3px, rgba(0,0,0,0.35) 3px, rgba(0,0,0,0.35) 4px)",
        opacity: 0.3,
      }} />

      {/* Moving scan beam */}
      <div style={{
        position: "absolute",
        top: scanY,
        left: 0,
        right: 0,
        height: 2,
        background: `linear-gradient(90deg, transparent, ${neonCyan}, transparent)`,
        opacity: 0.15,
      }} />

      {/* Neon gradient overlay */}
      <AbsoluteFill style={{
        background: `linear-gradient(180deg, transparent 30%, rgba(120,0,200,0.25) 70%, rgba(0,200,255,0.2) 100%)`,
      }} />

      {/* Neon corner accents */}
      <div style={{
        position: "absolute", top: 80, left: 50,
        width: 60, height: 60,
        borderTop: `3px solid ${neonPurple}`,
        borderLeft: `3px solid ${neonPurple}`,
        opacity: flicker * pulse,
        boxShadow: `0 0 10px ${neonPurple}, inset 0 0 10px rgba(191,0,255,0.3)`,
      }} />
      <div style={{
        position: "absolute", top: 80, right: 50,
        width: 60, height: 60,
        borderTop: `3px solid ${neonCyan}`,
        borderRight: `3px solid ${neonCyan}`,
        opacity: flicker * pulse,
        boxShadow: `0 0 10px ${neonCyan}, inset 0 0 10px rgba(0,245,255,0.3)`,
      }} />
      <div style={{
        position: "absolute", bottom: 80, left: 50,
        width: 60, height: 60,
        borderBottom: `3px solid ${neonCyan}`,
        borderLeft: `3px solid ${neonCyan}`,
        opacity: flicker * pulse,
        boxShadow: `0 0 10px ${neonCyan}`,
      }} />
      <div style={{
        position: "absolute", bottom: 80, right: 50,
        width: 60, height: 60,
        borderBottom: `3px solid ${neonPurple}`,
        borderRight: `3px solid ${neonPurple}`,
        opacity: flicker * pulse,
        boxShadow: `0 0 10px ${neonPurple}`,
      }} />

      <SubtitleRenderer
        text={text}
        style={subtitleStyle as SubtitleStyle}
        fontSize={subtitleFontSize || 64}
        strokeWidth={0}
        color={subtitleColor || neonCyan}
        position={subtitlePosition || "bottom"}
        delaySec={subtitleDelay}
        rotation={subtitleRotation}
        pixelY={subtitlePixelY}
      />
    </AbsoluteFill>
  );
};
