import React from "react";
import { AbsoluteFill, Img, interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { SubtitleRenderer } from "../subtitles/SubtitleRenderer";
import type { SubtitleStyle } from "../types";

export const SlideSplitScreen: React.FC<{
  imageUrl: string;
  text: string;
  subtitleStyle: string;
  subtitleFontSize?: number;
  subtitleColor?: string;
  subtitlePosition?: "bottom" | "center" | "top";
}> = ({
  imageUrl, text, subtitleStyle, subtitleFontSize, subtitleColor, subtitlePosition,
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

      {/* Bottom half - Text handled by SubtitleRenderer */}
      <div style={{
        position: "absolute", bottom: 0, left: 0, right: 0, height: "45%",
        display: "flex", alignItems: "center", justifyContent: "center",
        padding: "0 60px", transform: `translateY(${textY}px)`,
        background: "linear-gradient(180deg, #1a1a2e, #0f0f1a)",
      }}>
        <div style={{ position: "relative", width: "100%", minHeight: 150 }}>
          <SubtitleRenderer
            text={text}
            style={subtitleStyle as SubtitleStyle}
            fontSize={subtitleFontSize || 62}
            color={subtitleColor || "#fff"}
            position={subtitlePosition || "center"}
            strokeWidth={0}
          />
        </div>
      </div>
    </AbsoluteFill>
  );
};
