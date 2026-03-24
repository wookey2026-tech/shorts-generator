import React from "react";
import { AbsoluteFill, Img, interpolate, useCurrentFrame, useVideoConfig } from "remotion";
import { SubtitleRenderer } from "../subtitles/SubtitleRenderer";
import type { SubtitleStyle } from "../types";

export const SlideCapcutBold: React.FC<{ imageUrl: string; text: string; subtitleStyle: string }> = ({
  imageUrl, text, subtitleStyle,
}) => {
  const frame = useCurrentFrame();
  const { durationInFrames } = useVideoConfig();
  const scale = interpolate(frame, [0, durationInFrames], [1, 1.12], { extrapolateRight: "clamp" });

  return (
    <AbsoluteFill style={{ backgroundColor: "#000", overflow: "hidden" }}>
      {imageUrl ? (
        <Img src={imageUrl} style={{ width: "100%", height: "100%", objectFit: "cover", transform: `scale(${scale})` }} />
      ) : (
        <AbsoluteFill style={{ background: "linear-gradient(135deg, #667eea 0%, #764ba2 100%)" }} />
      )}
      <AbsoluteFill style={{ background: "linear-gradient(transparent 40%, rgba(0,0,0,0.85) 100%)" }} />
      <SubtitleRenderer text={text} style={subtitleStyle as SubtitleStyle} fontSize={72} strokeWidth={16} />
      <AbsoluteFill style={{ justifyContent: "flex-end" }}>
        <div style={{ height: 6, background: "linear-gradient(90deg, #ff6b6b, #feca57, #48dbfb, #ff9ff3)", opacity: interpolate(frame, [0, 15], [0, 1], { extrapolateRight: "clamp" }) }} />
      </AbsoluteFill>
    </AbsoluteFill>
  );
};
