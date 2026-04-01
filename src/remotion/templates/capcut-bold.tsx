import React from "react";
import { AbsoluteFill, interpolate, useCurrentFrame } from "remotion";
import { SubtitleRenderer } from "../subtitles/SubtitleRenderer";
import { CameraMove, detectCameraPreset } from "../camera/CameraMove";
import type { SubtitleStyle } from "../types";

// 슬라이드별 그라데이션 오버레이 색상 순환
const OVERLAY_GRADIENTS = [
  "linear-gradient(transparent 55%, rgba(180,0,0,0.35) 100%)",    // 빨강계
  "linear-gradient(transparent 55%, rgba(0,50,180,0.35) 100%)",   // 파랑계
  "linear-gradient(transparent 55%, rgba(120,0,180,0.35) 100%)",  // 보라계
  "linear-gradient(transparent 55%, rgba(180,120,0,0.35) 100%)",  // 골드계
  "linear-gradient(transparent 55%, rgba(0,150,100,0.35) 100%)",  // 청록계
];

export const SlideCapcutBold: React.FC<{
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
  const overlayGradient = OVERLAY_GRADIENTS[slideIndex % OVERLAY_GRADIENTS.length];

  return (
    <AbsoluteFill style={{ backgroundColor: "#000" }}>
      <CameraMove imageUrl={imageUrl} videoUrl={videoUrl} preset={detectCameraPreset(prompt || "")}>
        <AbsoluteFill style={{ background: overlayGradient }} />
        <SubtitleRenderer
          text={text}
          style={subtitleStyle as SubtitleStyle}
          fontSize={subtitleFontSize || 72}
          color={subtitleColor || "#fff"}
          position="bottom"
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
        <AbsoluteFill style={{ justifyContent: "flex-end" }}>
          <div style={{ height: 6, background: "linear-gradient(90deg, #ff6b6b, #feca57, #48dbfb, #ff9ff3)", opacity: interpolate(frame, [0, 15], [0, 1], { extrapolateRight: "clamp" }) }} />
        </AbsoluteFill>
      </CameraMove>
    </AbsoluteFill>
  );
};
