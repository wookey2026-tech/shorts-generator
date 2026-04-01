import React from "react";
import { AbsoluteFill, interpolate, useCurrentFrame, useVideoConfig } from "remotion";
import { SubtitleRenderer } from "../subtitles/SubtitleRenderer";
import { CameraMove, detectCameraPreset } from "../camera/CameraMove";
import type { SubtitleStyle } from "../types";

export const SlideVintage: React.FC<{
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
  imageUrl, videoUrl, text, subtitleStyle, prompt, subtitleFontSize, subtitleColor, subtitlePosition,
  slideIndex = 0, subtitleDelay, subtitleRotation, subtitlePixelY, subtitlePixelX,
  subtitleEditMode, onSubtitleMove, onSubtitleResize,
}) => {
  const frame = useCurrentFrame();

  // Film grain flicker
  const grainSeed = frame % 4;
  const grainOpacity = grainSeed === 0 ? 0.06 : grainSeed === 1 ? 0.04 : grainSeed === 2 ? 0.05 : 0.03;
  // Light leak warm overlay
  const leakOpacity = 0.08 + Math.sin(frame * 0.06) * 0.03;

  return (
    <AbsoluteFill style={{ backgroundColor: "#1a1408", overflow: "hidden" }}>
      {/* Full image with sepia + desaturation */}
      <div style={{
        position: "absolute", inset: 0,
        filter: "sepia(0.3) saturate(0.8) brightness(0.95) contrast(1.05)",
      }}>
        <CameraMove imageUrl={imageUrl} videoUrl={videoUrl} preset={detectCameraPreset(prompt || "")} />
      </div>

      {/* Warm color overlay */}
      <AbsoluteFill style={{
        backgroundColor: "rgba(180, 140, 80, 0.08)",
        mixBlendMode: "multiply",
      }} />

      {/* Film grain */}
      <AbsoluteFill style={{
        backgroundImage: "repeating-linear-gradient(0deg, transparent, transparent 1px, rgba(200,180,150,0.08) 1px, rgba(200,180,150,0.08) 2px), repeating-linear-gradient(90deg, transparent, transparent 2px, rgba(200,180,150,0.05) 2px, rgba(200,180,150,0.05) 3px)",
        opacity: grainOpacity * 10,
      }} />

      {/* Light leak */}
      <AbsoluteFill style={{
        background: "radial-gradient(circle at 80% 20%, rgba(255,200,100,0.15) 0%, transparent 50%)",
        opacity: leakOpacity * 5,
      }} />

      {/* Vignette */}
      <AbsoluteFill style={{
        background: "radial-gradient(ellipse at center, transparent 55%, rgba(20,15,5,0.5) 100%)",
      }} />

      <SubtitleRenderer
        text={text}
        style={subtitleStyle as SubtitleStyle}
        fontSize={subtitleFontSize || 72}
        color={subtitleColor || "#f5e6d0"}
        position="bottom"
        fontFamily="'Pretendard Variable', 'Pretendard', sans-serif"
        strokeWidth={16}
        strokeColor="rgba(30,20,5,0.8)"
        slideIndex={slideIndex}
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
