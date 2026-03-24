import React from "react";
import { AbsoluteFill, interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { CameraMove, detectCameraPreset } from "../camera/CameraMove";
import { SubtitleRenderer } from "../subtitles/SubtitleRenderer";
import type { SubtitleStyle } from "../types";

const MAGAZINE_NAMES = ["VOGUE", "DAZED", "NYLON", "BAZAAR", "MONOCLE"];

export const SlideMagazine: React.FC<{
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
}> = ({
  imageUrl, text, subtitleStyle, prompt, subtitleFontSize, subtitleColor, subtitlePosition,
  slideIndex = 0, subtitleDelay, subtitleRotation, subtitlePixelY,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const magazineName = MAGAZINE_NAMES[slideIndex % MAGAZINE_NAMES.length];

  // Animations
  const titleFade = interpolate(frame, [3, 15], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const barcodeFade = interpolate(frame, [8, 20], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const subtitleSlide = spring({ frame: frame - 5, fps, config: { damping: 200 }, durationInFrames: 12 });
  const subtitleY = interpolate(subtitleSlide, [0, 1], [60, 0]);

  // Barcode stripes (CSS vertical lines)
  const barcodeStripes = Array.from({ length: 24 }, (_, i) => {
    const w = i % 3 === 0 ? 3 : i % 5 === 0 ? 4 : 2;
    return (
      <div key={i} style={{
        width: w,
        height: 60,
        backgroundColor: "#fff",
        marginRight: i % 4 === 0 ? 3 : 1,
        opacity: 0.85,
      }} />
    );
  });

  return (
    <AbsoluteFill style={{ backgroundColor: "#000" }}>
      {/* Full-screen image */}
      <CameraMove imageUrl={imageUrl} preset={detectCameraPreset(prompt || "")}>
        {/* Subtle left gradient - max 20% opacity for readability */}
        <AbsoluteFill style={{
          background: "linear-gradient(to right, rgba(0,0,0,0.20) 0%, rgba(0,0,0,0.08) 35%, transparent 60%)",
        }} />

        {/* Bottom gradient for text area */}
        <AbsoluteFill style={{
          background: "linear-gradient(to top, rgba(0,0,0,0.25) 0%, transparent 40%)",
        }} />

        {/* Magazine title - top center */}
        <div style={{
          position: "absolute",
          top: 50,
          left: 0,
          right: 0,
          textAlign: "center",
          opacity: titleFade,
        }}>
          <div style={{
            fontFamily: "'Inter', 'Helvetica Neue', sans-serif",
            fontSize: 32,
            fontWeight: 300,
            color: "#fff",
            letterSpacing: 18,
            textTransform: "uppercase",
          }}>
            {magazineName}
          </div>
        </div>

        {/* Subtitle - bottom left */}
        <div style={{
          position: "absolute",
          bottom: 120,
          left: 50,
          right: 200,
          transform: `translateY(${subtitleY}px)`,
          opacity: subtitleSlide,
        }}>
          <SubtitleRenderer
            text={text}
            style={subtitleStyle as SubtitleStyle}
            fontSize={68}
            color="#fff"
            position="center"
            fontFamily="'Black Han Sans', sans-serif"
            strokeWidth={0}
            slideIndex={slideIndex}
            delaySec={subtitleDelay}
            rotation={subtitleRotation}
            pixelY={subtitlePixelY}
          />
        </div>

        {/* Barcode decoration - bottom right */}
        <div style={{
          position: "absolute",
          bottom: 50,
          right: 40,
          display: "flex",
          flexDirection: "row",
          alignItems: "flex-end",
          opacity: barcodeFade,
        }}>
          <div style={{ display: "flex", flexDirection: "row", alignItems: "flex-end" }}>
            {barcodeStripes}
          </div>
          <div style={{
            fontFamily: "'Courier New', monospace",
            fontSize: 10,
            color: "#fff",
            opacity: 0.7,
            marginLeft: 6,
            letterSpacing: 2,
            writingMode: "vertical-rl",
            textOrientation: "mixed",
          }}>
            VOL.{slideIndex + 1}
          </div>
        </div>
      </CameraMove>
    </AbsoluteFill>
  );
};
