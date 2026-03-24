import React from "react";
import { AbsoluteFill, Img, interpolate, useCurrentFrame, useVideoConfig } from "remotion";
import { SubtitleRenderer } from "../subtitles/SubtitleRenderer";
import type { SubtitleStyle } from "../types";

export const SlideTypewriter: React.FC<{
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
  const { durationInFrames } = useVideoConfig();

  const imgScale = interpolate(frame, [0, durationInFrames], [1.0, 1.04], { extrapolateRight: "clamp" });
  // Blinking cursor
  const cursorOpacity = Math.floor(frame / 15) % 2 === 0 ? 1 : 0;
  const textOpacity = interpolate(frame, [5, 20], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });

  return (
    <AbsoluteFill style={{ backgroundColor: "#f4f1ea", overflow: "hidden" }}>
      {/* Image area - top 55% */}
      {imageUrl ? (
        <div style={{ position: "absolute", top: 0, left: 0, right: 0, height: "55%", overflow: "hidden" }}>
          <Img src={imageUrl} style={{
            width: "100%", height: "100%", objectFit: "cover",
            transform: `scale(${imgScale})`,
            filter: "sepia(0.15) contrast(0.95)",
          }} />
        </div>
      ) : (
        <div style={{ position: "absolute", top: 0, left: 0, right: 0, height: "55%", background: "linear-gradient(135deg, #e8e2d4 0%, #d4cfc0 100%)" }} />
      )}

      {/* Paper texture for text area */}
      <div style={{
        position: "absolute", bottom: 0, left: 0, right: 0, height: "48%",
        backgroundColor: "#f4f1ea",
        backgroundImage: "repeating-linear-gradient(0deg, transparent, transparent 30px, rgba(0,0,150,0.04) 30px, rgba(0,0,150,0.04) 31px)",
      }}>
        {/* Red margin line */}
        <div style={{ position: "absolute", top: 0, bottom: 0, left: 80, width: 2, backgroundColor: "rgba(200,60,60,0.25)" }} />

        {/* Text area */}
        <div style={{
          position: "absolute",
          top: 60,
          left: 110,
          right: 60,
          bottom: 60,
          opacity: textOpacity,
        }}>
          <SubtitleRenderer
            text={text}
            style={subtitleStyle as SubtitleStyle}
            fontSize={48}
            color="#333"
            position="center"
            fontFamily="'Courier New', 'Noto Sans Mono', monospace"
            strokeWidth={0}
            slideIndex={slideIndex}
            delaySec={subtitleDelay}
            rotation={subtitleRotation}
            pixelY={subtitlePixelY}
          />
        </div>

        {/* Blinking cursor */}
        <div style={{
          position: "absolute",
          bottom: 200,
          right: 120,
          width: 3,
          height: 48,
          backgroundColor: "#333",
          opacity: cursorOpacity,
        }} />
      </div>
    </AbsoluteFill>
  );
};
