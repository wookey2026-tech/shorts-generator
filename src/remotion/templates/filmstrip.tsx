import React from "react";
import { AbsoluteFill, interpolate, useCurrentFrame, useVideoConfig } from "remotion";
import { SubtitleRenderer } from "../subtitles/SubtitleRenderer";
import { CameraMove, detectCameraPreset } from "../camera/CameraMove";
import type { SubtitleStyle } from "../types";

export const SlideFilmstrip: React.FC<{
  imageUrl: string;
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
}> = ({
  imageUrl, text, subtitleStyle, prompt, subtitleFontSize, subtitleColor, subtitlePosition,
  slideIndex = 0, subtitleDelay, subtitleRotation, subtitlePixelY,
}) => {
  const frame = useCurrentFrame();
  const { durationInFrames } = useVideoConfig();

  // Film grain flicker
  const grainOpacity = 0.03 + (frame % 3 === 0 ? 0.02 : 0);
  // Sprocket hole positions
  const sprocketCount = 12;
  const sprocketSpacing = 1920 / sprocketCount;
  // Subtle film scroll effect
  const scrollOffset = (frame * 0.5) % sprocketSpacing;

  return (
    <AbsoluteFill style={{ backgroundColor: "#0a0a0a", overflow: "hidden" }}>
      {/* Film strip top bar */}
      <div style={{ position: "absolute", top: 0, left: 0, right: 0, height: 140, backgroundColor: "#111", zIndex: 2 }}>
        {Array.from({ length: sprocketCount + 1 }).map((_, i) => (
          <div key={`top-${i}`} style={{
            position: "absolute",
            top: 45,
            left: i * sprocketSpacing - scrollOffset,
            width: 50,
            height: 50,
            borderRadius: 8,
            backgroundColor: "#1a1a1a",
            border: "3px solid #333",
          }} />
        ))}
      </div>

      {/* Film strip bottom bar */}
      <div style={{ position: "absolute", bottom: 0, left: 0, right: 0, height: 140, backgroundColor: "#111", zIndex: 2 }}>
        {Array.from({ length: sprocketCount + 1 }).map((_, i) => (
          <div key={`bot-${i}`} style={{
            position: "absolute",
            top: 45,
            left: i * sprocketSpacing - scrollOffset,
            width: 50,
            height: 50,
            borderRadius: 8,
            backgroundColor: "#1a1a1a",
            border: "3px solid #333",
          }} />
        ))}
      </div>

      {/* Image area between film strips */}
      <div style={{ position: "absolute", top: 140, bottom: 140, left: 0, right: 0, overflow: "hidden" }}>
        <CameraMove imageUrl={imageUrl} preset={detectCameraPreset(prompt || "")} />
      </div>

      {/* Film grain overlay */}
      <AbsoluteFill style={{
        background: "repeating-linear-gradient(0deg, transparent, transparent 1px, rgba(255,255,255,0.03) 1px, rgba(255,255,255,0.03) 2px)",
        opacity: grainOpacity,
        zIndex: 3,
      }} />

      {/* Vignette */}
      <AbsoluteFill style={{
        background: "radial-gradient(ellipse at center, transparent 60%, rgba(0,0,0,0.4) 100%)",
        zIndex: 3,
      }} />

      <div style={{ zIndex: 4, position: "absolute", inset: 0 }}>
        <SubtitleRenderer
          text={text}
          style={subtitleStyle as SubtitleStyle}
          fontSize={72}
          color="#fff"
          position="bottom"
          fontFamily="'Black Han Sans', sans-serif"
          strokeWidth={10}
          slideIndex={slideIndex}
          delaySec={subtitleDelay}
          rotation={subtitleRotation}
          pixelY={subtitlePixelY}
        />
      </div>
    </AbsoluteFill>
  );
};
