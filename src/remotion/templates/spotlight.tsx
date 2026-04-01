import React from "react";
import { AbsoluteFill, interpolate, useCurrentFrame, useVideoConfig } from "remotion";
import { SubtitleRenderer } from "../subtitles/SubtitleRenderer";
import { CameraMove, detectCameraPreset } from "../camera/CameraMove";
import type { SubtitleStyle } from "../types";

// Spotlight center positions per slide
const SPOT_POSITIONS = [
  { x: 50, y: 45 },
  { x: 40, y: 50 },
  { x: 60, y: 40 },
  { x: 45, y: 55 },
  { x: 55, y: 45 },
];

export const SlideSpotlight: React.FC<{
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
  const { durationInFrames } = useVideoConfig();

  const pos = SPOT_POSITIONS[slideIndex % SPOT_POSITIONS.length];
  // Spotlight radius grows on enter
  const radius = interpolate(frame, [0, 20, durationInFrames], [5, 50, 55], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  // Subtle breathing
  const breathe = Math.sin(frame * 0.08) * 2;
  const spotRadius = radius + breathe;

  // Subtle position drift
  const driftX = pos.x + Math.sin(frame * 0.03) * 3;
  const driftY = pos.y + Math.cos(frame * 0.025) * 2;

  return (
    <AbsoluteFill style={{ backgroundColor: "#000", overflow: "hidden" }}>
      {/* Full image */}
      <CameraMove imageUrl={imageUrl} videoUrl={videoUrl} preset={detectCameraPreset(prompt || "")} />

      {/* Spotlight mask - dark everywhere except spotlight circle */}
      <AbsoluteFill style={{
        background: `radial-gradient(circle at ${driftX}% ${driftY}%, transparent ${spotRadius}%, rgba(0,0,0,0.85) ${spotRadius + 10}%)`,
      }} />

      {/* Subtle warm glow at spotlight edge */}
      <AbsoluteFill style={{
        background: `radial-gradient(circle at ${driftX}% ${driftY}%, rgba(255,220,150,0.08) ${spotRadius - 5}%, transparent ${spotRadius + 5}%)`,
      }} />

      <SubtitleRenderer
        text={text}
        style={subtitleStyle as SubtitleStyle}
        fontSize={subtitleFontSize || 72}
        color={subtitleColor || "#fff"}
        position="center"
        fontFamily="'Pretendard Variable', 'Pretendard', sans-serif"
        strokeWidth={16}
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
