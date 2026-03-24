import React from "react";
import { AbsoluteFill, Img, interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { SubtitleRenderer } from "../subtitles/SubtitleRenderer";
import type { SubtitleStyle } from "../types";

export const SlideGradientWave: React.FC<{ imageUrl: string; text: string; subtitleStyle: string }> = ({
  imageUrl, text, subtitleStyle,
}) => {
  const frame = useCurrentFrame();
  const { fps, durationInFrames } = useVideoConfig();

  // Animated gradient position
  const gradientAngle = interpolate(frame, [0, durationInFrames], [135, 225], { extrapolateRight: "clamp" });
  const scale = interpolate(frame, [0, durationInFrames], [1, 1.1], { extrapolateRight: "clamp" });

  // Wave shapes moving
  const wave1Y = Math.sin(frame * 0.05) * 30;
  const wave2Y = Math.cos(frame * 0.04) * 25;

  return (
    <AbsoluteFill style={{ overflow: "hidden" }}>
      {/* Background image or gradient */}
      {imageUrl ? (
        <Img src={imageUrl} style={{ width: "100%", height: "100%", objectFit: "cover", transform: `scale(${scale})`, filter: "brightness(0.5) saturate(1.4)" }} />
      ) : (
        <AbsoluteFill style={{ background: `linear-gradient(${gradientAngle}deg, #ff6b6b, #feca57, #48dbfb, #ff9ff3)` }} />
      )}

      {/* Animated wave overlays */}
      <div style={{
        position: "absolute", bottom: wave1Y + 300, left: -100, right: -100, height: 600,
        background: "rgba(255,255,255,0.06)",
        borderRadius: "50%",
        transform: "scaleX(2)",
      }} />
      <div style={{
        position: "absolute", bottom: wave2Y + 200, left: -100, right: -100, height: 500,
        background: "rgba(0,0,0,0.1)",
        borderRadius: "50%",
        transform: "scaleX(2.5)",
      }} />

      {/* Dark overlay for text readability */}
      <AbsoluteFill style={{ background: "linear-gradient(transparent 30%, rgba(0,0,0,0.6) 100%)" }} />

      <SubtitleRenderer text={text} style={subtitleStyle as SubtitleStyle} fontSize={68} strokeWidth={14} />
    </AbsoluteFill>
  );
};
