import React from "react";
import { AbsoluteFill, Img, interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { SubtitleRenderer } from "../subtitles/SubtitleRenderer";
import type { SubtitleStyle } from "../types";

// Per-slide rotation angles for variety
const POLAROID_ANGLES = [-8, 3, -5, 6, -2];

export const SlidePolaroid: React.FC<{
  imageUrl: string;
  text: string;
  subtitleStyle: string;
  subtitleFontSize?: number;
  subtitleColor?: string;
  subtitlePosition?: "bottom" | "center" | "top";
  slideIndex?: number;
  subtitleDelay?: number;
  subtitleRotation?: number;
  subtitlePixelY?: number | null;
}> = ({
  imageUrl, text, subtitleStyle, subtitleFontSize, subtitleColor, subtitlePosition, slideIndex = 0,
  subtitleDelay, subtitleRotation, subtitlePixelY,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const targetAngle = POLAROID_ANGLES[slideIndex % POLAROID_ANGLES.length];
  const drop = spring({ frame: frame - 3, fps, config: { damping: 30, stiffness: 120 } });
  const rotate = interpolate(drop, [0, 1], [targetAngle - 10, targetAngle]);
  const scale = interpolate(drop, [0, 1], [0.5, 1]);
  const y = interpolate(drop, [0, 1], [-400, 0]);

  return (
    <AbsoluteFill style={{ backgroundColor: "#f5f0e8", overflow: "hidden" }}>
      {/* Subtle texture */}
      <AbsoluteFill style={{ background: "radial-gradient(circle at 70% 30%, rgba(255,255,255,0.4) 0%, transparent 60%)" }} />

      {/* Polaroid card */}
      <AbsoluteFill style={{ justifyContent: "center", alignItems: "center" }}>
        <div style={{
          transform: `translateY(${y}px) rotate(${rotate}deg) scale(${scale})`,
          backgroundColor: "#fff",
          padding: "30px 30px 80px 30px",
          boxShadow: "0 20px 60px rgba(0,0,0,0.15), 0 8px 20px rgba(0,0,0,0.1)",
          width: 750,
        }}>
          {/* Photo area – 3:4 ratio */}
          <div style={{ width: 690, height: 920, overflow: "hidden", backgroundColor: "#eee" }}>
            {imageUrl ? (
              <Img src={imageUrl} style={{ width: "100%", height: "100%", objectFit: "cover" }} />
            ) : (
              <div style={{ width: "100%", height: "100%", background: "linear-gradient(135deg, #ffecd2, #fcb69f)" }} />
            )}
          </div>

          {/* Caption area handled by SubtitleRenderer */}
          <div style={{
            marginTop: 25,
            position: "relative",
            minHeight: 80,
          }}>
            <SubtitleRenderer
              text={text}
              style={subtitleStyle as SubtitleStyle}
              fontSize={42}
              color="#333"
              position="center"
              fontFamily="'Pretendard Variable', 'Pretendard', sans-serif"
              strokeWidth={0}
              delaySec={subtitleDelay}
              rotation={subtitleRotation}
              pixelY={subtitlePixelY}
            />
          </div>
        </div>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};
