import React from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import { SubtitleRenderer } from "../subtitles/SubtitleRenderer";
import { CameraMove, detectCameraPreset } from "../camera/CameraMove";
import type { SubtitleStyle } from "../types";

// Per-slide wave color palettes
const WAVE_COLORS: [string, string][] = [
  ["rgba(255,255,255,0.06)", "rgba(0,0,0,0.1)"],
  ["rgba(100,200,255,0.08)", "rgba(0,50,150,0.12)"],
  ["rgba(255,180,100,0.08)", "rgba(150,50,0,0.1)"],
  ["rgba(180,100,255,0.08)", "rgba(80,0,150,0.1)"],
  ["rgba(100,255,180,0.07)", "rgba(0,150,80,0.1)"],
];

export const SlideGradientWave: React.FC<{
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
  imageUrl, text, subtitleStyle, prompt, subtitleFontSize, subtitleColor, subtitlePosition, slideIndex = 0,
  subtitleDelay, subtitleRotation, subtitlePixelY,
}) => {
  const frame = useCurrentFrame();

  // Alternate wave direction per slide: even→normal, odd→reversed
  const dir = slideIndex % 2 === 0 ? 1 : -1;
  const wave1Y = Math.sin(frame * 0.05 * dir) * 30;
  const wave2Y = Math.cos(frame * 0.04 * dir) * 25;

  // Pick color palette by slideIndex
  const [color1, color2] = WAVE_COLORS[slideIndex % WAVE_COLORS.length];

  return (
    <AbsoluteFill style={{ overflow: "hidden" }}>
      {/* Camera move + brightness/saturation filter */}
      <div style={{ position: "absolute", inset: 0, filter: "brightness(0.75) saturate(1.1)" }}>
        <CameraMove imageUrl={imageUrl} preset={detectCameraPreset(prompt || "")} />
      </div>

      {/* Animated wave overlays — direction & color vary per slide */}
      <div style={{
        position: "absolute", bottom: wave1Y + 300, left: -100, right: -100, height: 600,
        background: color1,
        borderRadius: "50%",
        transform: `scaleX(${dir === 1 ? 2 : -2})`,
      }} />
      <div style={{
        position: "absolute", bottom: wave2Y + 200, left: -100, right: -100, height: 500,
        background: color2,
        borderRadius: "50%",
        transform: `scaleX(${dir === 1 ? 2.5 : -2.5})`,
      }} />

      {/* Dark overlay for text readability */}
      <AbsoluteFill style={{ background: "linear-gradient(transparent 50%, rgba(0,0,0,0.35) 100%)" }} />

      <SubtitleRenderer
        text={text}
        style={subtitleStyle as SubtitleStyle}
        fontSize={subtitleFontSize || 68}
        color={subtitleColor}
        position={subtitlePosition}
        strokeWidth={14}
        delaySec={subtitleDelay}
        rotation={subtitleRotation}
        pixelY={subtitlePixelY}
      />
    </AbsoluteFill>
  );
};
