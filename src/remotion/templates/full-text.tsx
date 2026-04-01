import React from "react";
import { AbsoluteFill, interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { CameraMove, detectCameraPreset } from "../camera/CameraMove";
import { SubtitleRenderer } from "../subtitles/SubtitleRenderer";
import type { SubtitleStyle } from "../types";

const GRADIENTS = [
  "linear-gradient(135deg, #667eea 0%, #764ba2 100%)",
  "linear-gradient(135deg, #f093fb 0%, #f5576c 100%)",
  "linear-gradient(135deg, #4facfe 0%, #00f2fe 100%)",
  "linear-gradient(135deg, #43e97b 0%, #38f9d7 100%)",
  "linear-gradient(135deg, #fa709a 0%, #fee140 100%)",
];

export const SlideFullText: React.FC<{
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
  imageUrl, videoUrl, text, subtitleStyle, subtitleFontSize, subtitleColor, subtitlePosition, slideIndex,
  subtitleDelay, subtitleRotation, subtitlePixelY, subtitlePixelX, prompt,
  subtitleEditMode, onSubtitleMove, onSubtitleResize,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const gradient = slideIndex != null
    ? GRADIENTS[slideIndex % GRADIENTS.length]
    : GRADIENTS[text.split("").reduce((a, c) => a + c.charCodeAt(0), 0) % GRADIENTS.length];

  const enter = spring({ frame: frame - 3, fps, config: { damping: 200 }, durationInFrames: 8 });
  const scale = interpolate(enter, [0, 1], [0.7, 1]);
  const opacity = interpolate(frame, [0, 12], [0, 1], { extrapolateRight: "clamp" });

  return (
    <AbsoluteFill style={{ background: gradient, overflow: "hidden" }}>
      {imageUrl && (
        <div style={{ position: "absolute", inset: 0, filter: "brightness(0.3)" }}>
          <CameraMove imageUrl={imageUrl} videoUrl={videoUrl} preset={detectCameraPreset(prompt || "")} />
        </div>
      )}
      <AbsoluteFill style={{
        background: imageUrl ? "none" : "radial-gradient(circle at 30% 50%, rgba(255,255,255,0.15) 0%, transparent 50%)",
      }} />

      <AbsoluteFill style={{
        justifyContent: "center", alignItems: "center",
        padding: 80, opacity, transform: `scale(${scale})`,
      }}>
        <SubtitleRenderer
          text={text}
          style={subtitleStyle as SubtitleStyle}
          fontSize={subtitleFontSize || 72}
          color={subtitleColor || "#fff"}
          position="center"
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
    </AbsoluteFill>
  );
};
