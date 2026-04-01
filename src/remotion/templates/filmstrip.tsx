import React from "react";
import { AbsoluteFill, interpolate, useCurrentFrame, useVideoConfig } from "remotion";
import { CameraMove, detectCameraPreset } from "../camera/CameraMove";
import { SubtitleRenderer } from "../subtitles/SubtitleRenderer";
import type { SubtitleStyle } from "../types";

export const SlideFilmstrip: React.FC<{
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
  const { durationInFrames } = useVideoConfig();

  const stripWidth = 110;
  const sprocketW = 26;
  const sprocketH = 18;
  const sprocketSpacing = 48;
  const sprocketCount = 45;

  // Sprockets scroll top→bottom, 3x faster than before
  const scrollOffset = (frame * 3.5) % sprocketSpacing;

  // Film grain - finer
  const grainOpacity = 0.01 + (frame % 3 === 0 ? 0.006 : 0);

  // Countdown leader
  const countdownNum = Math.max(2, 8 - (slideIndex % 7));
  const countdownFade = interpolate(frame, [0, 15], [0, 0.7], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const sweepAngle = interpolate(frame, [0, durationInFrames], [0, -360], {
    extrapolateRight: "clamp",
  });

  // Sprocket positions - scrolling downward
  const sprockets = Array.from({ length: sprocketCount }).map((_, i) => ({
    top: i * sprocketSpacing + scrollOffset - sprocketSpacing,
  }));

  return (
    <AbsoluteFill style={{ backgroundColor: "#0a0a0a", overflow: "hidden" }}>
      {/* Fullscreen image with camera movement */}
      <CameraMove imageUrl={imageUrl} videoUrl={videoUrl} preset={detectCameraPreset(prompt || '')} />

      {/* White frame lines — top & bottom */}
      <div
        style={{
          display: "none",
        }}
      />

      {/* Left sprocket strip */}
      <div
        style={{
          position: "absolute",
          top: 0,
          bottom: 0,
          left: 0,
          width: stripWidth,
          backgroundColor: "rgba(0,0,0,0.85)",
          zIndex: 2,
        }}
      >
        {sprockets.map((s, i) => (
          <div
            key={`l-${i}`}
            style={{
              position: "absolute",
              top: s.top,
              left: (stripWidth - sprocketW) / 2,
              width: sprocketW,
              height: sprocketH,
              borderRadius: 3,
              backgroundColor: "rgba(15,15,15,0.9)",
              border: "1.5px solid rgba(70,65,50,0.5)",
            }}
          />
        ))}
      </div>

      {/* Right sprocket strip */}
      <div
        style={{
          position: "absolute",
          top: 0,
          bottom: 0,
          right: 0,
          width: stripWidth,
          backgroundColor: "rgba(0,0,0,0.85)",
          zIndex: 2,
        }}
      >
        {sprockets.map((s, i) => (
          <div
            key={`r-${i}`}
            style={{
              position: "absolute",
              top: s.top,
              right: (stripWidth - sprocketW) / 2,
              width: sprocketW,
              height: sprocketH,
              borderRadius: 3,
              backgroundColor: "rgba(15,15,15,0.9)",
              border: "1.5px solid rgba(70,65,50,0.5)",
            }}
          />
        ))}
      </div>

      {/* Film countdown — circle + crosshair + sweep + number */}
      <div
        style={{
          position: "absolute",
          top: 28,
          left: "50%",
          transform: "translateX(-50%)",
          zIndex: 5,
          opacity: countdownFade,
        }}
      >
        <svg width="76" height="76" viewBox="0 0 76 76">
          <circle
            cx="38"
            cy="38"
            r="35"
            fill="none"
            stroke="rgba(255,255,255,0.65)"
            strokeWidth="2"
          />
          <line x1="38" y1="3" x2="38" y2="73" stroke="rgba(255,255,255,0.4)" strokeWidth="1" />
          <line x1="3" y1="38" x2="73" y2="38" stroke="rgba(255,255,255,0.4)" strokeWidth="1" />
          <line
            x1="38"
            y1="38"
            x2="38"
            y2="5"
            stroke="rgba(255,255,255,0.5)"
            strokeWidth="1.5"
            transform={`rotate(${sweepAngle} 38 38)`}
          />
          <text
            x="38"
            y="38"
            textAnchor="middle"
            dominantBaseline="central"
            fill="rgba(255,255,255,0.8)"
            fontSize="28"
            fontWeight="700"
            fontFamily="monospace"
          >
            {countdownNum}
          </text>
        </svg>
      </div>

      <SubtitleRenderer
        text={text}
        style={subtitleStyle as SubtitleStyle}
        fontSize={subtitleFontSize ?? 60}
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

      {/* Film grain — finer cross-hatch */}
      <AbsoluteFill
        style={{
          background:
            "repeating-linear-gradient(0deg, transparent, transparent 1px, rgba(255,255,255,0.012) 1px, rgba(255,255,255,0.012) 2px), repeating-linear-gradient(90deg, transparent, transparent 2px, rgba(255,255,255,0.008) 2px, rgba(255,255,255,0.008) 3px)",
          opacity: grainOpacity,
          zIndex: 6,
          pointerEvents: "none",
        }}
      />
    </AbsoluteFill>
  );
};
