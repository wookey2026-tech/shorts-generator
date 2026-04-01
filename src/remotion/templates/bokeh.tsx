import React from "react";
import { AbsoluteFill, interpolate, useCurrentFrame, useVideoConfig } from "remotion";
import { SubtitleRenderer } from "../subtitles/SubtitleRenderer";
import { CameraMove, detectCameraPreset } from "../camera/CameraMove";
import type { SubtitleStyle } from "../types";

// Per-slide bokeh circle configs
const BOKEH_SETS = [
  [{ x: 15, y: 25, size: 120, color: "rgba(255,200,100,0.12)" }, { x: 75, y: 60, size: 180, color: "rgba(100,200,255,0.1)" }, { x: 40, y: 80, size: 90, color: "rgba(255,150,200,0.1)" }, { x: 85, y: 20, size: 140, color: "rgba(150,255,150,0.08)" }],
  [{ x: 60, y: 30, size: 150, color: "rgba(200,150,255,0.1)" }, { x: 20, y: 70, size: 110, color: "rgba(255,220,100,0.12)" }, { x: 80, y: 75, size: 160, color: "rgba(100,255,200,0.08)" }, { x: 35, y: 15, size: 100, color: "rgba(255,100,150,0.1)" }],
  [{ x: 45, y: 40, size: 200, color: "rgba(100,150,255,0.1)" }, { x: 10, y: 55, size: 80, color: "rgba(255,200,150,0.12)" }, { x: 70, y: 15, size: 130, color: "rgba(200,255,150,0.08)" }, { x: 90, y: 80, size: 110, color: "rgba(255,150,255,0.1)" }],
];

export const SlideBokeh: React.FC<{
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

  const bokehCircles = BOKEH_SETS[slideIndex % BOKEH_SETS.length];

  return (
    <AbsoluteFill style={{ backgroundColor: "#0a0a14", overflow: "hidden" }}>
      {/* Blurred background image */}
      <div style={{ position: "absolute", inset: -20, filter: "blur(3px) brightness(0.85)" }}>
        <CameraMove imageUrl={imageUrl} videoUrl={videoUrl} preset={detectCameraPreset(prompt || "")} />
      </div>

      {/* Bokeh circles */}
      {bokehCircles.map((circle, i) => {
        const floatY = Math.sin(frame * 0.04 + i * 1.5) * 15;
        const floatX = Math.cos(frame * 0.03 + i * 2) * 10;
        const pulse = 0.8 + Math.sin(frame * 0.06 + i) * 0.2;
        return (
          <div key={i} style={{
            position: "absolute",
            left: `${circle.x + floatX * 0.3}%`,
            top: `${circle.y + floatY * 0.3}%`,
            width: circle.size * pulse,
            height: circle.size * pulse,
            borderRadius: "50%",
            background: circle.color,
            transform: "translate(-50%, -50%)",
          }} />
        );
      })}

      {/* Subtle warm overlay */}
      <AbsoluteFill style={{
        background: "linear-gradient(180deg, transparent 40%, rgba(0,0,0,0.2) 100%)",
      }} />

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
    </AbsoluteFill>
  );
};
