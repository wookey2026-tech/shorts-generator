import React from "react";
import { AbsoluteFill, interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { SubtitleRenderer } from "../subtitles/SubtitleRenderer";
import type { SubtitleStyle } from "../types";
import { CameraMove, detectCameraPreset } from '../camera/CameraMove';

export const SlideNewsFlash: React.FC<{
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
}> = ({ imageUrl, videoUrl, text, subtitleStyle, subtitleFontSize, subtitleColor, subtitlePosition, slideIndex = 0, subtitleDelay, subtitleRotation, subtitlePixelY, subtitlePixelX, prompt, subtitleEditMode, onSubtitleMove, onSubtitleResize }) => {
  const frame = useCurrentFrame();
  const { fps, durationInFrames } = useVideoConfig();

  // Banner slide in from left
  const bannerSpring = spring({ frame: frame - 8, fps, config: { damping: 200 }, durationInFrames: 10 });
  const bannerX = interpolate(bannerSpring, [0, 1], [-1100, 0]);

  // BREAKING flash
  const flashOpacity = interpolate(frame, [0, 5, 10, 15], [1, 0, 1, 0], { extrapolateRight: "clamp" });

  // Text fade in
  const textOpacity = interpolate(frame, [12, 25], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });

  // Ticker scroll
  const tickerX = interpolate(frame, [0, durationInFrames], [1100, -800], { extrapolateRight: "clamp" });

  return (
    <AbsoluteFill style={{ backgroundColor: "#0a0a1a", overflow: "hidden" }}>
      {/* Full image with slow pan */}
      <CameraMove imageUrl={imageUrl} videoUrl={videoUrl} preset={detectCameraPreset(prompt || '')} />

      {/* Subtle bottom gradient for text readability */}
      <AbsoluteFill style={{ background: "linear-gradient(transparent 60%, rgba(0,0,0,0.4) 100%)" }} />

      {/* BREAKING label */}
      <div style={{
        position: "absolute",
        bottom: 230,
        left: 40,
        backgroundColor: "#e74c3c",
        color: "#fff",
        fontSize: 26,
        fontWeight: 900,
        fontFamily: "'Inter', sans-serif",
        padding: "8px 20px",
        letterSpacing: 4,
        opacity: frame > 15 ? 1 : flashOpacity,
      }}>
        BREAKING
      </div>

      {/* News banner with text inside */}
      <div style={{
        position: "absolute",
        bottom: 80,
        left: 0,
        right: 0,
        transform: `translateX(${bannerX}px)`,
      }}>
        <div style={{
          backgroundColor: "rgba(10,10,30,0.85)",
          borderLeft: "6px solid #e74c3c",
          marginLeft: 40,
          marginRight: 40,
          padding: "24px 40px",
        }}>
          <div style={{
            fontSize: 56,
            fontWeight: 900,
            fontFamily: "'Pretendard Variable', 'Pretendard', sans-serif",
            color: "#fff",
            lineHeight: 1.3,
            wordBreak: "keep-all" as const,
            textAlign: "left" as const,
            opacity: textOpacity,
          }}>
            {text}
          </div>
        </div>
      </div>

      {/* Bottom red ticker */}
      <div style={{
        position: "absolute",
        bottom: 0,
        left: 0,
        right: 0,
        height: 50,
        backgroundColor: "#e74c3c",
        display: "flex",
        alignItems: "center",
        overflow: "hidden",
      }}>
        <div style={{
          color: "#fff",
          fontSize: 22,
          fontWeight: 700,
          fontFamily: "'Inter', sans-serif",
          letterSpacing: 2,
          whiteSpace: "nowrap",
          transform: `translateX(${tickerX}px)`,
        }}>
          SHORTS GENERATOR &bull; BREAKING NEWS &bull; LIVE UPDATE
        </div>
      </div>
    </AbsoluteFill>
  );
};
