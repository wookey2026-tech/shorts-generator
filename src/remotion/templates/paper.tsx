import React from "react";
import { AbsoluteFill, Img, interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { SubtitleRenderer } from "../subtitles/SubtitleRenderer";
import type { SubtitleStyle } from "../types";

export const SlidePaper: React.FC<{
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

  const sp = spring({ frame: frame - 8, fps, config: { damping: 100, stiffness: 60 } });
  const cardY = interpolate(sp, [0, 1], [80, 0]);
  const cardOpacity = interpolate(frame, [8, 22], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });

  const bgOpacity = interpolate(frame, [0, 15], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  // Subtle card tilt
  const tilt = interpolate(sp, [0, 1], [-2.5, -0.8]);

  return (
    <AbsoluteFill style={{ backgroundColor: "#f0ead6", overflow: "hidden" }}>
      {imageUrl ? (
        <Img src={imageUrl} style={{
          width: "100%", height: "100%", objectFit: "cover",
          filter: "sepia(0.35) brightness(1.05) saturate(0.7)",
          opacity: bgOpacity * 0.55,
        }} />
      ) : (
        <AbsoluteFill style={{ background: "linear-gradient(160deg, #f5edd8 0%, #ede0c4 100%)" }} />
      )}

      {/* Paper texture lines */}
      <AbsoluteFill style={{
        backgroundImage: "repeating-linear-gradient(0deg, transparent, transparent 38px, rgba(0,0,100,0.06) 38px, rgba(0,0,100,0.06) 40px)",
        opacity: bgOpacity,
      }} />

      {/* Red margin line */}
      <div style={{
        position: "absolute",
        top: 0, bottom: 0,
        left: 90,
        width: 2,
        backgroundColor: "rgba(200,60,60,0.35)",
        opacity: bgOpacity,
      }} />

      {/* Hole punches */}
      {[200, 540, 880, 1220, 1560].map((y) => (
        <div key={y} style={{
          position: "absolute",
          top: y, left: 30,
          width: 28, height: 28,
          borderRadius: "50%",
          backgroundColor: "rgba(200,185,160,0.9)",
          border: "2px solid rgba(170,150,120,0.5)",
          opacity: bgOpacity,
        }} />
      ))}

      {/* Polaroid-style card */}
      <div style={{
        position: "absolute",
        bottom: 180,
        left: "50%",
        transform: `translateX(-50%) translateY(${cardY}px) rotate(${tilt}deg)`,
        opacity: cardOpacity,
        backgroundColor: "#fff",
        padding: "44px 52px 56px",
        boxShadow: "4px 6px 24px rgba(0,0,0,0.18), 2px 2px 0 rgba(0,0,0,0.06)",
        minWidth: 600,
        maxWidth: 780,
      }}>
        <div style={{ position: "relative", minHeight: 100 }}>
          <SubtitleRenderer
            text={text}
            style={subtitleStyle as SubtitleStyle}
            fontSize={subtitleFontSize || 52}
            color={subtitleColor || "#2c2020"}
            position={subtitlePosition || "center"}
            strokeWidth={0}
            delaySec={subtitleDelay}
            rotation={subtitleRotation}
            pixelY={subtitlePixelY}
          />
        </div>
        {/* Underline doodle */}
        <div style={{
          marginTop: 18,
          height: 3,
          background: "rgba(60,60,180,0.3)",
          borderRadius: 2,
          transform: "rotate(-0.5deg)",
        }} />
      </div>
    </AbsoluteFill>
  );
};
