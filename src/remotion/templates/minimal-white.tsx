import React from "react";
import { AbsoluteFill, Img, interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { SubtitleRenderer } from "../subtitles/SubtitleRenderer";
import type { SubtitleStyle } from "../types";

export const SlideMinimalWhite: React.FC<{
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
  const { fps } = useVideoConfig();

  const sp = spring({ frame: frame - 8, fps, config: { damping: 180, stiffness: 60 } });
  const textOpacity = interpolate(frame, [8, 26], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const textY = interpolate(sp, [0, 1], [30, 0]);

  const lineWidth = interpolate(frame, [5, 30], [0, 220], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const lineOpacity = interpolate(frame, [5, 20], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });

  const imgOpacity = interpolate(frame, [0, 20], [0, 0.12], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });

  return (
    <AbsoluteFill style={{ backgroundColor: "#ffffff", overflow: "hidden" }}>
      {imageUrl ? (
        <Img src={imageUrl} style={{
          width: "100%", height: "100%", objectFit: "cover",
          filter: "grayscale(1) brightness(1.3) contrast(0.8)",
          opacity: imgOpacity,
        }} />
      ) : null}

      {/* Clean center layout */}
      <AbsoluteFill style={{
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        justifyContent: "center",
        padding: "0 100px",
      }}>
        {/* Top decorative line */}
        <div style={{
          width: lineWidth,
          height: 2,
          backgroundColor: "#000",
          marginBottom: 48,
          opacity: lineOpacity,
        }} />

        {/* Main text handled by SubtitleRenderer */}
        <div style={{
          opacity: textOpacity,
          transform: `translateY(${textY}px)`,
          width: "100%",
          position: "relative",
          height: 100, // Fixed height for container
        }}>
          <SubtitleRenderer
            text={text}
            style={subtitleStyle as SubtitleStyle}
            fontSize={subtitleFontSize || 68}
            color={subtitleColor || "#111"}
            position={subtitlePosition || "center"}
            strokeWidth={0}
            delaySec={subtitleDelay}
            rotation={subtitleRotation}
            pixelY={subtitlePixelY}
          />
        </div>

        {/* Bottom decorative line */}
        <div style={{
          width: lineWidth * 0.5,
          height: 1,
          backgroundColor: "#aaa",
          marginTop: 48,
          opacity: lineOpacity,
        }} />
      </AbsoluteFill>
    </AbsoluteFill>
  );
};
