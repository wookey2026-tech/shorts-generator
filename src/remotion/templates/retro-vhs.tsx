import React from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import { SubtitleRenderer } from "../subtitles/SubtitleRenderer";
import { CameraMove, detectCameraPreset } from "../camera/CameraMove";
import type { SubtitleStyle } from "../types";

export const SlideRetroVhs: React.FC<{
  imageUrl: string;
  videoUrl?: string;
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
  subtitlePixelX?: number | null;
  subtitleEditMode?: boolean;
  onSubtitleMove?: (x: number, y: number) => void;
  onSubtitleResize?: (fontSize: number) => void;
}> = ({
  imageUrl, videoUrl, text, subtitleStyle, prompt, subtitleFontSize, subtitleColor, subtitlePosition, slideIndex = 0,
  subtitleDelay, subtitleRotation, subtitlePixelY, subtitlePixelX,
  subtitleEditMode, onSubtitleMove, onSubtitleResize,
}) => {
  const frame = useCurrentFrame();

  // VHS intensity fades: first slide strongest → progressively weaker
  const intensity = Math.max(0.2, 1 - slideIndex * 0.2);

  // VHS scan line effect — speed scales with intensity
  const scanLineY = (frame * 8 * intensity) % 1920;
  // Slight RGB shift — amplitude scales with intensity
  const rgbShift = Math.sin(frame * 0.3) * 3 * intensity;
  // Static noise flicker — opacity scales with intensity
  const baseNoise = frame % 3 === 0 ? 0.04 : 0.02;
  const noiseOpacity = baseNoise * intensity;
  // Timestamp
  const sec = Math.floor(frame / 30);
  const min = Math.floor(sec / 60);
  const timestamp = `REC ● ${String(min).padStart(2, "0")}:${String(sec % 60).padStart(2, "0")}`;

  return (
    <AbsoluteFill style={{ backgroundColor: "#0a0a0a", overflow: "hidden" }}>
      {/* Camera move + VHS color shift */}
      <div style={{
        position: "absolute", inset: 0,
        transform: `translateX(${rgbShift}px)`,
        filter: "saturate(1.05) contrast(1.0)",
      }}>
        <CameraMove imageUrl={imageUrl} videoUrl={videoUrl} preset={detectCameraPreset(prompt || "")} />
      </div>

      {/* VHS overlay effects */}
      <AbsoluteFill style={{ mixBlendMode: "overlay", opacity: noiseOpacity, background: "repeating-linear-gradient(0deg, transparent, transparent 2px, rgba(255,255,255,0.5) 2px, rgba(255,255,255,0.5) 4px)" }} />

      {/* Scan line */}
      <div style={{ position: "absolute", top: scanLineY, left: 0, right: 0, height: 4, backgroundColor: "rgba(255,255,255,0.08)" }} />

      {/* Vignette */}
      <AbsoluteFill style={{ background: "radial-gradient(ellipse at center, transparent 65%, rgba(0,0,0,0.4) 100%)" }} />

      {/* Dark overlay */}
      <AbsoluteFill style={{ background: "linear-gradient(transparent 60%, rgba(0,0,0,0.35) 100%)" }} />

      {/* REC timestamp */}
      <div style={{ position: "absolute", top: 60, right: 50, color: "#ff3333", fontSize: 28, fontFamily: "monospace", fontWeight: 700, opacity: frame % 40 < 30 ? 1 : 0 }}>
        {timestamp}
      </div>

      <SubtitleRenderer
        text={text}
        style={subtitleStyle as SubtitleStyle}
        fontSize={subtitleFontSize || 72}
        color={subtitleColor || "#fff"}
        position="bottom"
        fontFamily="'Pretendard Variable', 'Pretendard', sans-serif"
        strokeWidth={16}
        delaySec={subtitleDelay}
        rotation={subtitleRotation}
        pixelY={subtitlePixelY}
        pixelX={subtitlePixelX}
        editMode={subtitleEditMode}
        onMove={onSubtitleMove}
        onResize={onSubtitleResize}
      />
    </AbsoluteFill>
  );
};
