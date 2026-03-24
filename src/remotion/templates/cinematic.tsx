import React from "react";
import { AbsoluteFill, Img, interpolate, useCurrentFrame, useVideoConfig } from "remotion";

export const SlideCinematic: React.FC<{
  imageUrl: string;
  text: string;
  subtitleStyle: string;
  prompt?: string;
  subtitleFontSize?: number;
  subtitleColor?: string;
  subtitlePosition?: "bottom" | "center" | "top";
  slideIndex?: number;
  subtitleDelay?: number;
  subtitleRotation?: number;
  subtitlePixelY?: number | null;
}> = ({ imageUrl, text }) => {
  const frame = useCurrentFrame();
  const { durationInFrames } = useVideoConfig();

  const scale = interpolate(frame, [0, durationInFrames], [1, 1.06], { extrapolateRight: "clamp" });
  const textOpacity = interpolate(frame, [10, 25], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });

  return (
    <AbsoluteFill style={{ backgroundColor: "#000", overflow: "hidden" }}>
      {/* Full image */}
      {imageUrl ? (
        <Img src={imageUrl} style={{ width: "100%", height: "100%", objectFit: "cover", transform: `scale(${scale})` }} />
      ) : (
        <AbsoluteFill style={{ background: "linear-gradient(135deg, #0f0c29 0%, #302b63 50%, #24243e 100%)" }} />
      )}

      {/* Letterbox bars - fixed 80px */}
      <div style={{ position: "absolute", top: 0, left: 0, right: 0, height: 80, backgroundColor: "#000" }} />
      <div style={{ position: "absolute", bottom: 0, left: 0, right: 0, height: 80, backgroundColor: "#000" }} />

      {/* Subtitle - centered at bottom, inside letterbox safe area */}
      <div style={{
        position: "absolute",
        bottom: 100,
        left: 60,
        right: 60,
        opacity: textOpacity,
      }}>
        <div style={{
          fontSize: 56,
          fontWeight: 900,
          fontFamily: "'Black Han Sans', sans-serif",
          color: "#fff",
          textAlign: "center" as const,
          lineHeight: 1.3,
          wordBreak: "keep-all" as const,
          textShadow: "0 2px 20px rgba(0,0,0,0.8)",
        }}>
          {text}
        </div>
      </div>
    </AbsoluteFill>
  );
};
