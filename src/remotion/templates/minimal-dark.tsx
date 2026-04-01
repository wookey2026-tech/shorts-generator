import React from "react";
import { AbsoluteFill } from "remotion";
import { CameraMove, detectCameraPreset } from "../camera/CameraMove";
import { SubtitleRenderer } from "../subtitles/SubtitleRenderer";
import type { SubtitleStyle } from "../types";

export const SlideMinimalDark: React.FC<{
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
}> = ({
  imageUrl, videoUrl, text, subtitleStyle, subtitleFontSize, subtitleColor, subtitlePosition,
  slideIndex, subtitleDelay, subtitleRotation, subtitlePixelY, subtitlePixelX, prompt,
  subtitleEditMode, onSubtitleMove, onSubtitleResize,
}) => {
  return (
    <AbsoluteFill style={{ backgroundColor: "#0d0d0d", overflow: "hidden" }}>
      <CameraMove imageUrl={imageUrl} videoUrl={videoUrl} preset={detectCameraPreset(prompt || '')} />

      {/* Subtle bottom gradient only - 20% opacity */}
      <div style={{
        position: "absolute",
        bottom: 0, left: 0, right: 0,
        height: "40%",
        background: "linear-gradient(to top, rgba(0,0,0,0.20) 0%, transparent 100%)",
      }} />

      <SubtitleRenderer
        text={text}
        style={subtitleStyle as SubtitleStyle}
        fontSize={subtitleFontSize || 72}
        color={subtitleColor || "#fff"}
        position="bottom"
        fontFamily="'Pretendard Variable', 'Pretendard', sans-serif"
        strokeWidth={8}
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
