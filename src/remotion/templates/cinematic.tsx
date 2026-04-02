import React from "react";
import { AbsoluteFill, interpolate, spring, useCurrentFrame, useVideoConfig, Video, staticFile } from "remotion";
import { CameraMove, detectCameraPreset } from "../camera/CameraMove";
import { SubtitleRenderer } from "../subtitles/SubtitleRenderer";
import type { SubtitleStyle } from "../types";

export const SlideCinematic: React.FC<{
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
}> = ({ imageUrl, videoUrl, text, subtitleStyle, prompt, subtitleFontSize, subtitleColor, subtitlePosition, slideIndex, subtitleDelay, subtitleRotation, subtitlePixelY, subtitlePixelX, subtitleEditMode, onSubtitleMove, onSubtitleResize }) => {
  const frame = useCurrentFrame();
  const { fps, durationInFrames, width } = useVideoConfig();

  // Letterbox slide-in: 0px → 80px with spring
  const letterboxSpring = spring({ frame, fps, config: { damping: 80, stiffness: 100, mass: 0.8 }, durationInFrames: 25 });
  const letterboxH = interpolate(letterboxSpring, [0, 1], [0, 80]);

  // Lens flare: horizontal light streak moving left → right across the frame
  const flareX = interpolate(frame, [5, durationInFrames * 0.7], [-400, width + 400], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const flareOpacity = interpolate(frame, [5, 15, durationInFrames * 0.5, durationInFrames * 0.7], [0, 0.35, 0.25, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });

  return (
    <AbsoluteFill style={{ backgroundColor: "#000", overflow: "hidden" }}>
      {/* Full image or video background */}
      {videoUrl ? (
        <Video src={videoUrl.startsWith('blob:') || videoUrl.startsWith('http') ? videoUrl : staticFile(videoUrl)} style={{ width: "100%", height: "100%", objectFit: "cover" }} />
      ) : (
        <CameraMove imageUrl={imageUrl} preset={detectCameraPreset(prompt || '')} />
      )}

      {/* Teal & Orange color grading overlay - very subtle 15% */}
      <AbsoluteFill style={{
        background: "linear-gradient(180deg, rgba(0,128,128,0.15) 0%, rgba(255,140,0,0.15) 100%)",
        mixBlendMode: "overlay",
      }} />

      {/* Horizontal lens flare light streak */}
      <div style={{
        position: "absolute",
        top: "38%",
        left: flareX,
        width: 600,
        height: 3,
        background: "linear-gradient(90deg, transparent 0%, rgba(255,245,200,0.9) 30%, rgba(255,255,255,1) 50%, rgba(255,245,200,0.9) 70%, transparent 100%)",
        opacity: flareOpacity,
        filter: "blur(2px)",
        boxShadow: "0 0 30px 10px rgba(255,245,200,0.3)",
      }} />

      {/* Letterbox bars - spring animated slide-in */}
      <div style={{ position: "absolute", top: 0, left: 0, right: 0, height: letterboxH, backgroundColor: "#000" }} />
      <div style={{ position: "absolute", bottom: 0, left: 0, right: 0, height: letterboxH, backgroundColor: "#000" }} />

      <SubtitleRenderer
        text={text}
        style={subtitleStyle as SubtitleStyle}
        fontSize={subtitleFontSize ?? 72}
        color={subtitleColor ?? "#fff"}
        position={subtitlePosition ?? "center"}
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
