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
  slideIndex = 0, subtitleDelay, subtitleRotation, subtitlePixelY,
}) => {
  const frame = useCurrentFrame();
  const { fps, durationInFrames } = useVideoConfig();

  const sp = spring({ frame: frame - 3, fps, config: { damping: 10, stiffness: 300, mass: 0.6 } });
  const bubbleScale = interpolate(sp, [0, 1], [0, 1]);
  const rotation = interpolate(sp, [0, 1], [-8, -1.5]);

  const bgScale = interpolate(frame, [0, durationInFrames], [1.0, 1.05], { extrapolateRight: "clamp" });
  const textOpacity = interpolate(frame, [5, 18], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });

  // Alternate tail position per slide
  const tailLeft = slideIndex % 2 === 0 ? 100 : undefined;
  const tailRight = slideIndex % 2 === 1 ? 100 : undefined;

  return (
    <AbsoluteFill style={{ backgroundColor: "#fffde0", overflow: "hidden" }}>
      {/* Full-screen image — no heavy filters */}
      {imageUrl ? (
        <Img src={imageUrl} style={{
          width: "100%", height: "100%", objectFit: "cover",
          transform: `scale(${bgScale})`,
        }} />
      ) : (
        <AbsoluteFill style={{ background: "linear-gradient(135deg, #fffde0 0%, #fff5a0 100%)" }} />
      )}

      {/* Thick comic border */}
      <AbsoluteFill style={{
        border: "10px solid #000",
        boxSizing: "border-box",
        pointerEvents: "none",
      }} />

      {/* Speech bubble with subtitle */}
      <div style={{
        position: "absolute",
        bottom: 160,
        left: "50%",
        transform: `translateX(-50%) scale(${bubbleScale}) rotate(${rotation}deg)`,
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
          ...(tailLeft !== undefined ? { left: tailLeft } : { right: tailRight }),
          width: 0,
          height: 0,
          borderLeft: "30px solid transparent",
          borderRight: "10px solid transparent",
          borderTop: "52px solid #000",
        }} />
        <div style={{
          position: "absolute",
          bottom: -42,
          ...(tailLeft !== undefined ? { left: tailLeft + 7 } : { right: (tailRight || 0) + 7 }),
          width: 0,
          height: 0,
          borderLeft: "22px solid transparent",
          borderRight: "6px solid transparent",
          borderTop: "42px solid #fff",
        }} />

        <div style={{ position: "relative", width: "100%", minHeight: 120, display: "flex", alignItems: "center", justifyContent: "center" }}>
          <div style={{ fontSize: 58, fontFamily: "'Do Hyeon', sans-serif", color: "#000", textAlign: "center" }}>{text}</div>
        </div>
      </div>
      <SubtitleRenderer
        text={text}
        style={subtitleStyle as SubtitleStyle}
        fontSize={72}
        color="#000"
        position="center"
        fontFamily="'Black Han Sans', sans-serif"
        strokeWidth={0}
        delaySec={subtitleDelay}
        rotation={subtitleRotation}
        pixelY={subtitlePixelY}
      />
    </AbsoluteFill>
  );
};
