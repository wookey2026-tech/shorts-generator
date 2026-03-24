import React from "react";
import { AbsoluteFill, Img, interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { SubtitleRenderer } from "../subtitles/SubtitleRenderer";
import type { SubtitleStyle } from "../types";

export const SlideCinematic: React.FC<{ imageUrl: string; text: string; subtitleStyle: string }> = ({
  imageUrl, text, subtitleStyle,
}) => {
  const frame = useCurrentFrame();
  const { fps, durationInFrames } = useVideoConfig();
  const panX = interpolate(frame, [0, durationInFrames], [20, -20], { extrapolateRight: "clamp" });

  return (
    <AbsoluteFill style={{ backgroundColor: "#000", overflow: "hidden" }}>
      {imageUrl ? (
        <Img src={imageUrl} style={{ width: "105%", height: "100%", objectFit: "cover", transform: `translateX(${panX}px) scale(1.05)` }} />
      ) : (
        <AbsoluteFill style={{ background: "linear-gradient(135deg, #0f0c29 0%, #302b63 50%, #24243e 100%)" }} />
      )}
      {/* Letterbox */}
      <div style={{ position: "absolute", top: 0, left: 0, right: 0, height: 140, backgroundColor: "#000" }} />
      <div style={{ position: "absolute", bottom: 0, left: 0, right: 0, height: 140, backgroundColor: "#000" }} />
      {/* Vignette */}
      <AbsoluteFill style={{ background: "radial-gradient(ellipse at center, transparent 50%, rgba(0,0,0,0.6) 100%)" }} />
      <SubtitleRenderer text={text} style={subtitleStyle as SubtitleStyle} fontSize={58} strokeWidth={12} />
    </AbsoluteFill>
  );
};
