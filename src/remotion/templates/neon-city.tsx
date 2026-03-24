import React from "react";
import { AbsoluteFill, Img, interpolate, useCurrentFrame, useVideoConfig } from "remotion";
import { SubtitleRenderer } from "../subtitles/SubtitleRenderer";
import type { SubtitleStyle } from "../types";

export const SlideNeonCity: React.FC<{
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
  const { durationInFrames } = useVideoConfig();

  const scale = interpolate(frame, [0, durationInFrames], [1.0, 1.05], { extrapolateRight: "clamp" });
  const neonCyan = "#00f5ff";
  const neonPurple = "#bf00ff";
  const pulse = 0.7 + Math.sin(frame * 0.12) * 0.3;
  const lineWidth = interpolate(frame, [5, 30], [0, 1080], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });

  return (
    <AbsoluteFill style={{ backgroundColor: "#040010", overflow: "hidden" }}>
      {/* Fullscreen image - no overlay */}
      {imageUrl ? (
        <Img src={imageUrl} style={{
          width: "100%", height: "100%", objectFit: "cover",
          transform: `scale(${scale})`,
        }} />
      ) : (
        <AbsoluteFill style={{ background: "linear-gradient(180deg, #040010 0%, #0a001a 60%, #000510 100%)" }} />
      )}

      {/* Thin neon line at bottom - decoration only */}
      <div style={{
        position: "absolute",
        bottom: 180,
        left: "50%",
        transform: "translateX(-50%)",
        width: lineWidth,
        height: 2,
        background: `linear-gradient(90deg, ${neonPurple}, ${neonCyan})`,
        opacity: pulse,
        boxShadow: `0 0 8px ${neonCyan}, 0 0 16px ${neonPurple}`,
      }} />

      {/* Neon glow on subtitles via textShadow inheritance */}
      <div style={{
        textShadow: `0 0 10px ${neonCyan}, 0 0 30px ${neonCyan}, 0 0 60px ${neonPurple}`,
      }}>
        <SubtitleRenderer
          text={text}
          style={subtitleStyle as SubtitleStyle}
          fontSize={72}
          color="#fff"
          position="bottom"
          fontFamily="'Black Han Sans', sans-serif"
          strokeWidth={0}
          slideIndex={slideIndex}
          delaySec={subtitleDelay}
          rotation={subtitleRotation}
          pixelY={subtitlePixelY}
        />
      </div>
    </AbsoluteFill>
  );
};
