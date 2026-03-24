import React from "react";
import { AbsoluteFill, Img, interpolate, useCurrentFrame, useVideoConfig } from "remotion";
import { SubtitleRenderer } from "../subtitles/SubtitleRenderer";
import type { SubtitleStyle } from "../types";

export const SlideRetroVhs: React.FC<{ imageUrl: string; text: string; subtitleStyle: string }> = ({
  imageUrl, text, subtitleStyle,
}) => {
  const frame = useCurrentFrame();
  const { durationInFrames } = useVideoConfig();
  const scale = interpolate(frame, [0, durationInFrames], [1.05, 1.12], { extrapolateRight: "clamp" });

  // VHS scan line effect
  const scanLineY = (frame * 8) % 1920;
  // Slight RGB shift
  const rgbShift = Math.sin(frame * 0.3) * 3;
  // Static noise flicker
  const noiseOpacity = frame % 3 === 0 ? 0.04 : 0.02;
  // Timestamp
  const sec = Math.floor(frame / 30);
  const min = Math.floor(sec / 60);
  const timestamp = `REC ● ${String(min).padStart(2, "0")}:${String(sec % 60).padStart(2, "0")}`;

  return (
    <AbsoluteFill style={{ backgroundColor: "#0a0a0a", overflow: "hidden" }}>
      {/* Image with slight color shift */}
      {imageUrl ? (
        <Img src={imageUrl} style={{
          width: "100%", height: "100%", objectFit: "cover",
          transform: `scale(${scale}) translateX(${rgbShift}px)`,
          filter: "saturate(1.3) contrast(1.1)",
        }} />
      ) : (
        <AbsoluteFill style={{ background: "linear-gradient(180deg, #1a0a2e 0%, #0a0a1a 100%)" }} />
      )}

      {/* VHS overlay effects */}
      <AbsoluteFill style={{ mixBlendMode: "overlay", opacity: noiseOpacity, background: "repeating-linear-gradient(0deg, transparent, transparent 2px, rgba(255,255,255,0.5) 2px, rgba(255,255,255,0.5) 4px)" }} />

      {/* Scan line */}
      <div style={{ position: "absolute", top: scanLineY, left: 0, right: 0, height: 4, backgroundColor: "rgba(255,255,255,0.08)" }} />

      {/* Vignette */}
      <AbsoluteFill style={{ background: "radial-gradient(ellipse at center, transparent 40%, rgba(0,0,0,0.7) 100%)" }} />

      {/* Dark overlay */}
      <AbsoluteFill style={{ background: "linear-gradient(transparent 50%, rgba(0,0,0,0.7) 100%)" }} />

      {/* REC timestamp */}
      <div style={{ position: "absolute", top: 60, right: 50, color: "#ff3333", fontSize: 28, fontFamily: "monospace", fontWeight: 700, opacity: frame % 40 < 30 ? 1 : 0 }}>
        {timestamp}
      </div>

      <SubtitleRenderer text={text} style={subtitleStyle as SubtitleStyle} fontSize={64} strokeWidth={14} />
    </AbsoluteFill>
  );
};
