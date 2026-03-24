import React from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import { SubtitleRenderer } from "../subtitles/SubtitleRenderer";
import { CameraMove, detectCameraPreset } from "../camera/CameraMove";
import type { SubtitleStyle } from "../types";

const WAVE_COLORS: [string, string][] = [
  ["rgba(255,255,255,0.06)", "rgba(0,0,0,0.08)"],
  ["rgba(100,200,255,0.07)", "rgba(0,50,150,0.08)"],
  ["rgba(255,180,100,0.07)", "rgba(150,50,0,0.08)"],
  ["rgba(180,100,255,0.07)", "rgba(80,0,150,0.08)"],
  ["rgba(100,255,180,0.06)", "rgba(0,150,80,0.08)"],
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

  const dir = slideIndex % 2 === 0 ? 1 : -1;
  const wave1Y = Math.sin(frame * 0.05 * dir) * 20;
  const wave2Y = Math.cos(frame * 0.04 * dir) * 15;

  const [color1, color2] = WAVE_COLORS[slideIndex % WAVE_COLORS.length];

  return (
    <AbsoluteFill style={{ overflow: "hidden" }}>
      {/* Image - brightness 0.85 (brighter) */}
      <div style={{ position: "absolute", inset: 0, filter: "brightness(0.85) saturate(1.1)" }}>
        <CameraMove imageUrl={imageUrl} preset={detectCameraPreset(prompt || "")} />
      </div>

      {/* Waves at bottom only - decoration, not covering image */}
      <div style={{
        position: "absolute", bottom: wave1Y - 50, left: -100, right: -100, height: 200,
        background: color1,
        borderRadius: "50%",
        transform: `scaleX(${dir === 1 ? 2 : -2})`,
      }} />
      <div style={{
        position: "absolute", bottom: wave2Y - 80, left: -100, right: -100, height: 160,
        background: color2,
        borderRadius: "50%",
        transform: `scaleX(${dir === 1 ? 2.5 : -2.5})`,
      }} />

      <SubtitleRenderer
        text={text}
        style={subtitleStyle as SubtitleStyle}
        fontSize={72}
        color="#fff"
        position="bottom"
        fontFamily="'Black Han Sans', sans-serif"
        strokeWidth={14}
        slideIndex={slideIndex}
        delaySec={subtitleDelay}
        rotation={subtitleRotation}
        pixelY={subtitlePixelY}
      />
    </AbsoluteFill>
  );
};
