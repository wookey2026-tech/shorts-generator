import React from "react";
import { AbsoluteFill, interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { SubtitleRenderer } from "../subtitles/SubtitleRenderer";
import { CameraMove, detectCameraPreset } from "../camera/CameraMove";
import type { SubtitleStyle } from "../types";

export const SlideGradientWave: React.FC<{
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
  imageUrl, text, subtitleStyle, prompt, subtitleFontSize, subtitleColor, subtitlePosition, slideIndex = 0,
  subtitleDelay, subtitleRotation, subtitlePixelY,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  // Glass card animation
  const cardScale = spring({ frame: frame - 3, fps, config: { damping: 180 }, durationInFrames: 12 });
  const cardOpacity = interpolate(frame, [2, 12], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const scale = interpolate(cardScale, [0, 1], [0.95, 1]);

  // Subtle border glow pulse
  const borderOpacity = interpolate(
    Math.sin(frame * 0.08),
    [-1, 1],
    [0.15, 0.35],
  );

  return (
    <AbsoluteFill style={{ overflow: "hidden" }}>
      {/* Full background image - clear and vivid */}
      <div style={{ position: "absolute", inset: 0, filter: "brightness(0.9) saturate(1.15)" }}>
        <CameraMove imageUrl={imageUrl} preset={detectCameraPreset(prompt || "")} />
      </div>

      {/* Glassmorphism card - centered */}
      <AbsoluteFill style={{
        display: "flex",
        justifyContent: "center",
        alignItems: "center",
      }}>
        <div style={{
          width: "80%",
          padding: "48px 40px",
          borderRadius: 24,
          background: "rgba(255,255,255,0.15)",
          backdropFilter: "blur(20px)",
          WebkitBackdropFilter: "blur(20px)",
          border: `1px solid rgba(255,255,255,${borderOpacity})`,
          boxShadow: "0 8px 32px rgba(0,0,0,0.25)",
          transform: `scale(${scale})`,
          opacity: cardOpacity,
          display: "flex",
          justifyContent: "center",
          alignItems: "center",
        }}>
          <SubtitleRenderer
            text={text}
            style={subtitleStyle as SubtitleStyle}
            fontSize={68}
            color="#fff"
            position="center"
            fontFamily="'Black Han Sans', sans-serif"
            strokeWidth={12}
            slideIndex={slideIndex}
            delaySec={subtitleDelay}
            rotation={subtitleRotation}
            pixelY={subtitlePixelY}
          />
        </div>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};
