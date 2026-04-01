import React from "react";
import { AbsoluteFill, interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { CameraMove, detectCameraPreset } from "../camera/CameraMove";
import { SubtitleRenderer } from "../subtitles/SubtitleRenderer";
import type { SubtitleStyle } from "../types";

const NEON_COLORS = ["#00f5ff", "#ff00ff", "#39ff14", "#ff8c00", "#b829dd"];

export const SlideGradientWave: React.FC<{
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
}> = ({ imageUrl, videoUrl, text, subtitleStyle, prompt, subtitleFontSize, subtitleColor, subtitlePosition, slideIndex = 0, subtitleDelay, subtitleRotation, subtitlePixelY, subtitlePixelX, subtitleEditMode, onSubtitleMove, onSubtitleResize }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const neonColor = NEON_COLORS[slideIndex % NEON_COLORS.length];

  // Frame spring entrance
  const frameProgress = spring({ frame, fps, config: { damping: 14, stiffness: 80, mass: 0.8 } });
  const frameScale = interpolate(frameProgress, [0, 1], [1.15, 1]);
  const frameOpacity = interpolate(frameProgress, [0, 1], [0, 1]);

  // Subtle glow pulse
  const pulse = interpolate(
    frame % 60,
    [0, 30, 60],
    [0.6, 1, 0.6],
    { extrapolateRight: "clamp" },
  );

  const inset = 32;

  return (
    <AbsoluteFill style={{ backgroundColor: "#0a0a14", overflow: "hidden" }}>
      {/* Fullscreen image with camera movement */}
      <CameraMove imageUrl={imageUrl} videoUrl={videoUrl} preset={detectCameraPreset(prompt || '')} />

      {/* Neon rectangle frame */}
      <div
        style={{
          position: "absolute",
          top: inset,
          left: inset,
          right: inset,
          bottom: inset,
          border: `3px solid ${neonColor}`,
          borderRadius: 12,
          opacity: frameOpacity,
          transform: `scale(${frameScale})`,
          boxShadow: [
            `0 0 8px ${neonColor}`,
            `0 0 20px ${neonColor}${Math.round(pulse * 153).toString(16).padStart(2, "0")}`,
            `0 0 40px ${neonColor}${Math.round(pulse * 77).toString(16).padStart(2, "0")}`,
            `inset 0 0 12px ${neonColor}${Math.round(pulse * 102).toString(16).padStart(2, "0")}`,
            `inset 0 0 30px ${neonColor}${Math.round(pulse * 38).toString(16).padStart(2, "0")}`,
          ].join(", "),
          pointerEvents: "none" as const,
          zIndex: 2,
        }}
      />

      <SubtitleRenderer
        text={text}
        style={subtitleStyle as SubtitleStyle}
        fontSize={subtitleFontSize ?? 64}
        color={subtitleColor ?? "#fff"}
        position={subtitlePosition ?? "bottom"}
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
