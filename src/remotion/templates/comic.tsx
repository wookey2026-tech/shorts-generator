import React from "react";
import { AbsoluteFill, Img, interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { SubtitleRenderer } from "../subtitles/SubtitleRenderer";
import type { SubtitleStyle } from "../types";

export const SlideComic: React.FC<{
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
  const { fps, durationInFrames } = useVideoConfig();

  const sp = spring({ frame: frame - 3, fps, config: { damping: 10, stiffness: 300, mass: 0.6 } });
  const scale = interpolate(sp, [0, 1], [0, 1]);
  const rotation = interpolate(sp, [0, 1], [-8, -1.5]);

  const bgScale = interpolate(frame, [0, durationInFrames], [1.0, 1.05], { extrapolateRight: "clamp" });
  const textOpacity = interpolate(frame, [5, 18], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });

  // POW burst pulse
  const burst = 1 + Math.sin(frame * 0.18) * 0.03;

  return (
    <AbsoluteFill style={{ backgroundColor: "#fffde0", overflow: "hidden" }}>
      {imageUrl ? (
        <Img src={imageUrl} style={{
          width: "100%", height: "100%", objectFit: "cover",
          transform: `scale(${bgScale})`,
          filter: "contrast(1.1) saturate(1.15)",
        }} />
      ) : (
        <AbsoluteFill style={{ background: "linear-gradient(135deg, #fffde0 0%, #fff5a0 100%)" }} />
      )}

      {/* Halftone dot overlay */}
      <AbsoluteFill style={{
        backgroundImage: "radial-gradient(circle, rgba(0,0,0,0.12) 1.5px, transparent 1.5px)",
        backgroundSize: "16px 16px",
        opacity: 0.6,
      }} />

      {/* Thick comic border */}
      <AbsoluteFill style={{
        border: "10px solid #000",
        boxSizing: "border-box",
        pointerEvents: "none",
      }} />

      {/* Speed lines radiating from center top */}
      <AbsoluteFill style={{
        background: "repeating-conic-gradient(from 0deg at 50% -20%, rgba(255,220,0,0.12) 0deg 2deg, transparent 2deg 6deg)",
        opacity: 0.5,
      }} />

      {/* POW star burst decoration */}
      <div style={{
        position: "absolute",
        top: 100,
        right: 60,
        width: 160,
        height: 160,
        transform: `scale(${burst}) rotate(${frame * 0.5}deg)`,
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
      }}>
        <svg viewBox="0 0 100 100" width={160} height={160}>
          <polygon points="50,0 61,35 98,35 68,57 79,91 50,70 21,91 32,57 2,35 39,35" fill="#ff3300" stroke="#000" strokeWidth="3" />
          <text x="50" y="58" textAnchor="middle" fontSize="22" fontWeight="900" fontFamily="Arial Black, sans-serif" fill="#fff">POW!</text>
        </svg>
      </div>

      {/* Main speech bubble */}
      <div style={{
        position: "absolute",
        bottom: 160,
        left: "50%",
        transform: `translateX(-50%) scale(${scale}) rotate(${rotation}deg)`,
        opacity: textOpacity,
        backgroundColor: "#fff",
        border: "7px solid #000",
        borderRadius: 24,
        padding: "36px 52px",
        minWidth: 560,
        maxWidth: 820,
        boxShadow: "8px 8px 0 #000",
      }}>
        {/* Speech bubble tail */}
        <div style={{
          position: "absolute",
          bottom: -52,
          left: 100,
          width: 0,
          height: 0,
          borderLeft: "30px solid transparent",
          borderRight: "10px solid transparent",
          borderTop: "52px solid #000",
        }} />
        <div style={{
          position: "absolute",
          bottom: -42,
          left: 107,
          width: 0,
          height: 0,
          borderLeft: "22px solid transparent",
          borderRight: "6px solid transparent",
          borderTop: "42px solid #fff",
        }} />

        <div style={{ position: "relative", width: "100%", minHeight: 120, display: "flex", alignItems: "center", justifyContent: "center" }}>
          <SubtitleRenderer
            text={text}
            style={subtitleStyle as SubtitleStyle}
            fontSize={subtitleFontSize || 58}
            color={subtitleColor || "#000"}
            strokeWidth={0}
            position={subtitlePosition || "center"}
            delaySec={subtitleDelay}
            rotation={subtitleRotation}
            pixelY={subtitlePixelY}
          />
        </div>
      </div>
    </AbsoluteFill>
  );
};
