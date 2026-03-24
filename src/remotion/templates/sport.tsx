import React from "react";
import { AbsoluteFill, Img, interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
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
  imageUrl, text, subtitleFontSize, subtitleColor, subtitlePosition,
  slideIndex, subtitleDelay, subtitleRotation, subtitlePixelY,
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

  const posY = subtitlePosition === "bottom" ? { bottom: 200 } : subtitlePosition === "top" ? { top: 200 } : { top: "50%", transform: "translateY(-50%)" };

  return (
    <AbsoluteFill style={{ backgroundColor: "#0d0d0d", overflow: "hidden" }}>
      {imageUrl ? (
        <Img src={imageUrl} style={{
          width: "100%", height: "100%", objectFit: "cover",
          transform: `scale(${bgScale})`,
          filter: "contrast(1.1) saturate(1.1) brightness(0.75)",
        }} />
      ) : (
        <AbsoluteFill style={{ background: "linear-gradient(160deg, #0d0d0d 0%, #1a0000 100%)" }} />
      )}

      {/* Diagonal stripe overlay */}
      <AbsoluteFill style={{
        backgroundImage: "repeating-linear-gradient(135deg, rgba(200,0,0,0.18) 0px, rgba(200,0,0,0.18) 30px, transparent 30px, transparent 60px)",
        transform: `translateX(${shakeX * 0.3}px)`,
      }} />

      {/* Dark gradient for text area */}
      <AbsoluteFill style={{ background: "linear-gradient(transparent 50%, rgba(0,0,0,0.45) 100%)" }} />

      {/* Red accent bar */}
      <div style={{
        position: "absolute",
        bottom: 320,
        left: 0,
        right: 0,
        height: 8,
        backgroundColor: "#cc0000",
        transform: `scaleX(${interpolate(sp, [0, 1], [0, 1])}) translateX(${shakeX}px)`,
        transformOrigin: "left center",
        boxShadow: "0 0 20px rgba(200,0,0,0.7)",
      }} />

      {/* Main text */}
      <div style={{
        position: "absolute",
        left: 50,
        right: 50,
        textAlign: "center",
        fontSize: subtitleFontSize || 78,
        fontWeight: 900,
        fontFamily: "'Inter', 'Arial Black', Impact, sans-serif",
        fontStyle: "italic",
        color: subtitleColor || "#fff",
        textTransform: "uppercase",
        letterSpacing: "0.04em",
        lineHeight: 1.1,
        opacity: textOpacity,
        transform: `scale(${textScale}) translate(${shakeX}px, ${shakeY}px)`,
        WebkitTextStroke: "3px rgba(0,0,0,0.8)",
        paintOrder: "stroke",
        wordBreak: "keep-all",
        textShadow: "0 4px 20px rgba(0,0,0,0.8)",
        ...posY,
      }}>
        {text}
      </div>

      {/* Bottom accent */}
      <div style={{
        position: "absolute",
        bottom: 140,
        left: 50,
        right: 50,
        height: 4,
        backgroundColor: "#cc0000",
        opacity: textOpacity,
        transform: `scaleX(${interpolate(sp, [0, 1], [0, 1])})`,
        transformOrigin: "center",
      }} />
    </AbsoluteFill>
  );
};
