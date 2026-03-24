import React from "react";
import { AbsoluteFill, Img, interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import type { SubtitleStyle } from "../types";

export const SlideSplitScreen: React.FC<{ imageUrl: string; text: string; subtitleStyle: string }> = ({
  imageUrl, text,
}) => {
  const frame = useCurrentFrame();
  const { fps, durationInFrames } = useVideoConfig();

  const imgSlide = spring({ frame: frame - 2, fps, config: { damping: 200 }, durationInFrames: 10 });
  const imgY = interpolate(imgSlide, [0, 1], [-960, 0]);

  const textSlide = spring({ frame: frame - 8, fps, config: { damping: 200 }, durationInFrames: 10 });
  const textY = interpolate(textSlide, [0, 1], [960, 0]);

  const scale = interpolate(frame, [0, durationInFrames], [1, 1.08], { extrapolateRight: "clamp" });

  return (
    <AbsoluteFill style={{ backgroundColor: "#111", overflow: "hidden" }}>
      {/* Top half - Image */}
      <div style={{
        position: "absolute", top: 0, left: 0, right: 0, height: "55%",
        overflow: "hidden", transform: `translateY(${imgY}px)`,
      }}>
        {imageUrl ? (
          <Img src={imageUrl} style={{ width: "100%", height: "100%", objectFit: "cover", transform: `scale(${scale})` }} />
        ) : (
          <div style={{ width: "100%", height: "100%", background: "linear-gradient(135deg, #1a1a2e 0%, #16213e 100%)" }} />
        )}
      </div>

      {/* Diagonal divider */}
      <div style={{
        position: "absolute", top: "52%", left: 0, right: 0, height: 80,
        background: "linear-gradient(135deg, #6366f1, #8b5cf6)",
        transform: "skewY(-3deg)",
        zIndex: 1,
      }} />

      {/* Bottom half - Text */}
      <div style={{
        position: "absolute", bottom: 0, left: 0, right: 0, height: "45%",
        display: "flex", alignItems: "center", justifyContent: "center",
        padding: "0 60px", transform: `translateY(${textY}px)`,
        background: "linear-gradient(180deg, #1a1a2e, #0f0f1a)",
      }}>
        <div style={{
          color: "#fff", fontSize: 62, fontWeight: 800,
          fontFamily: "'Noto Sans KR', 'Inter', sans-serif",
          textAlign: "center", lineHeight: 1.3, wordBreak: "keep-all",
        }}>
          {text}
        </div>
      </div>
    </AbsoluteFill>
  );
};
