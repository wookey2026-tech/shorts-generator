import React from "react";
import { AbsoluteFill, interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { CameraMove, detectCameraPreset } from "../camera/CameraMove";
import { SubtitleRenderer } from "../subtitles/SubtitleRenderer";
import type { SubtitleStyle } from "../types";

// 슬라이드별 악센트 색상 순환
const ACCENT_COLORS = ["#f5c518", "#ff6b6b", "#48dbfb", "#ff9ff3", "#6366f1"];

export const SlideMagazine: React.FC<{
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
  const { fps } = useVideoConfig();

  // FEATURED 라벨 위치 좌/우 교대
  const isRight = slideIndex % 2 === 1;
  const accentColor = ACCENT_COLORS[slideIndex % ACCENT_COLORS.length];

  const enter = spring({ frame: frame - 5, fps, config: { damping: 200 }, durationInFrames: 10 });
  const textX = interpolate(enter, [0, 1], [isRight ? 500 : -500, 0]);
  const lineH = interpolate(frame, [3, 20], [0, 250], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });

  // 좌/우에 따른 그라데이션 방향
  const gradientBg = isRight
    ? "linear-gradient(to left, rgba(0,0,0,0.4) 0%, rgba(0,0,0,0.15) 45%, transparent 100%)"
    : "linear-gradient(to right, rgba(0,0,0,0.4) 0%, rgba(0,0,0,0.15) 45%, transparent 100%)";

  return (
    <AbsoluteFill style={{ backgroundColor: "#111" }}>
      <CameraMove imageUrl={imageUrl} preset={detectCameraPreset(prompt || "")}>
        {/* Dark gradient for text area */}
        <AbsoluteFill style={{ background: gradientBg }} />

        {/* Magazine layout - 좌/우 교대 */}
        <AbsoluteFill style={{
          justifyContent: "center",
          paddingLeft: isRight ? 200 : 60,
          paddingRight: isRight ? 60 : 200,
          alignItems: isRight ? "flex-end" : "flex-start",
        }}>
          {/* Accent vertical line */}
          <div style={{
            width: 5, height: lineH, backgroundColor: accentColor,
            position: "absolute",
            ...(isRight ? { right: 40 } : { left: 40 }),
            top: "50%", transform: "translateY(-50%)",
          }} />

          {/* Text block */}
          <div style={{
            transform: `translateX(${textX}px)`,
            paddingLeft: isRight ? 0 : 20,
            paddingRight: isRight ? 20 : 0,
            textAlign: isRight ? "right" : "left",
          }}>
            <div style={{
              color: accentColor, fontSize: 24, fontWeight: 700,
              fontFamily: "'Inter', sans-serif", letterSpacing: 6,
              textTransform: "uppercase", marginBottom: 20,
            }}>
              FEATURED
            </div>
            <SubtitleRenderer
              text={text}
              style={subtitleStyle as SubtitleStyle}
              fontSize={subtitleFontSize || 64}
              color={subtitleColor || "#fff"}
              position={subtitlePosition || "center"}
              strokeWidth={0}
              slideIndex={slideIndex}
              delaySec={subtitleDelay}
              rotation={subtitleRotation}
              pixelY={subtitlePixelY}
            />
          </div>
        </AbsoluteFill>
      </CameraMove>
    </AbsoluteFill>
  );
};
