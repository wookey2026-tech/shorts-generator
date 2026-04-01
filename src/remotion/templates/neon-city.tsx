import React from "react";
import { AbsoluteFill, Img, interpolate, useCurrentFrame, useVideoConfig } from "remotion";
import { SubtitleRenderer } from "../subtitles/SubtitleRenderer";
import type { SubtitleStyle } from "../types";
import { CameraMove, detectCameraPreset } from '../camera/CameraMove';

export const SlideNeonCity: React.FC<{
  imageUrl: string;
  videoUrl?: string;
  text: string;
  subtitleStyle: string;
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
  prompt?: string;
}> = ({ imageUrl, videoUrl, text, subtitleStyle, subtitleFontSize, subtitleColor, subtitlePosition, slideIndex, subtitleDelay, subtitleRotation, subtitlePixelY, subtitlePixelX, prompt, subtitleEditMode, onSubtitleMove, onSubtitleResize }) => {
  const frame = useCurrentFrame();
  const { durationInFrames } = useVideoConfig();

  const scale = interpolate(frame, [0, durationInFrames], [1.0, 1.05], { extrapolateRight: "clamp" });
  const cyan = "#00f5ff";
  const magenta = "#ff00ff";
  // Glitch: RGB shift (deterministic, no Math.random)
  const glitchActive = frame % 30 < 3;
  const glitchX = glitchActive ? ((frame * 7 + 3) % 12 - 6) : 0;
  const glitchY = glitchActive ? ((frame * 11 + 5) % 8 - 4) : 0;

  // Scan lines
  const scanOpacity = 0.06 + (frame % 4 === 0 ? 0.03 : 0);

  // Neon line pulse
  const pulse = 0.7 + Math.sin(frame * 0.12) * 0.3;
  const lineWidth = interpolate(frame, [5, 30], [0, 1080], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });

  return (
    <AbsoluteFill style={{
      backgroundColor: "#040010", overflow: "hidden",
      transform: glitchActive ? `translate(${glitchX}px, ${glitchY}px)` : undefined,
    }}>
      {/* Fullscreen image */}
      <CameraMove imageUrl={imageUrl} videoUrl={videoUrl} preset={detectCameraPreset(prompt || '')} />

      {/* Glitch RGB shift layers */}
      {glitchActive && imageUrl && (
        <>
          <Img src={imageUrl} style={{
            position: "absolute", inset: 0, width: "100%", height: "100%", objectFit: "cover",
            transform: `scale(${scale}) translate(${glitchX}px, ${glitchY}px)`,
            opacity: 0.4, mixBlendMode: "screen",
            filter: "hue-rotate(90deg)",
          }} />
          <Img src={imageUrl} style={{
            position: "absolute", inset: 0, width: "100%", height: "100%", objectFit: "cover",
            transform: `scale(${scale}) translate(${-glitchX}px, ${-glitchY}px)`,
            opacity: 0.3, mixBlendMode: "screen",
            filter: "hue-rotate(-90deg)",
          }} />
        </>
      )}

      {/* Scan lines overlay */}
      <AbsoluteFill style={{
        background: "repeating-linear-gradient(0deg, transparent, transparent 3px, rgba(0,0,0,0.15) 3px, rgba(0,0,0,0.15) 4px)",
        opacity: scanOpacity, pointerEvents: "none",
      }} />

      {/* Neon line */}
      <div style={{
        position: "absolute", bottom: 230, left: "50%", transform: "translateX(-50%)",
        width: lineWidth, height: 2,
        background: `linear-gradient(90deg, ${magenta}, ${cyan})`,
        opacity: pulse,
        boxShadow: `0 0 8px ${cyan}, 0 0 16px ${magenta}`,
      }} />

      <SubtitleRenderer
        text={text}
        style={subtitleStyle as SubtitleStyle}
        fontSize={subtitleFontSize ?? 66}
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
