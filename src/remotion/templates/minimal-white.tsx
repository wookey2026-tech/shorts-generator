import React from "react";
import { AbsoluteFill, Img, interpolate, useCurrentFrame, useVideoConfig } from "remotion";

export const SlideMinimalWhite: React.FC<{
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
}> = ({ imageUrl, text }) => {
  const frame = useCurrentFrame();
  const { durationInFrames, width, height } = useVideoConfig();

  const fadeIn = interpolate(frame, [0, 15], [0, 1], { extrapolateRight: "clamp" });
  const progress = interpolate(frame, [0, durationInFrames], [0, 1], { extrapolateRight: "clamp" });

  const coverSize = 600;
  const barWidth = 700;
  const barHeight = 6;
  const coverTop = 320;

  return (
    <AbsoluteFill style={{ backgroundColor: "#000", overflow: "hidden" }}>
      {/* Blurred + darkened background */}
      {imageUrl ? (
        <Img
          src={imageUrl}
          style={{
            position: "absolute",
            top: 0,
            left: 0,
            width,
            height,
            objectFit: "cover",
            filter: "blur(15px) brightness(0.3)",
            transform: "scale(1.1)",
          }}
        />
      ) : (
        <div
          style={{
            position: "absolute",
            top: 0,
            left: 0,
            width,
            height,
            background: "linear-gradient(180deg, #1a1a2e 0%, #0a0a0a 100%)",
          }}
        />
      )}

      {/* Album cover */}
      <div
        style={{
          position: "absolute",
          top: coverTop,
          left: (width - coverSize) / 2,
          width: coverSize,
          height: coverSize,
          borderRadius: 16,
          overflow: "hidden",
          boxShadow: "0 20px 60px rgba(0,0,0,0.6)",
          opacity: fadeIn,
        }}
      >
        {imageUrl ? (
          <Img
            src={imageUrl}
            style={{
              width: "100%",
              height: "100%",
              objectFit: "cover",
            }}
          />
        ) : (
          <div
            style={{
              width: "100%",
              height: "100%",
              background: "linear-gradient(135deg, #667eea, #764ba2)",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
            }}
          >
            <span style={{ fontSize: 120, color: "rgba(255,255,255,0.3)" }}>♪</span>
          </div>
        )}
      </div>

      {/* Song title */}
      <div
        style={{
          position: "absolute",
          top: coverTop + coverSize + 50,
          left: 0,
          right: 0,
          textAlign: "center",
          opacity: fadeIn,
        }}
      >
        <span
          style={{
            fontSize: 48,
            fontFamily: "'Pretendard Variable', 'Pretendard', sans-serif",
            fontWeight: 700,
            color: "#ffffff",
            lineHeight: 1.3,
            wordBreak: "keep-all",
          }}
        >
          {text}
        </span>
      </div>

      {/* Artist name */}
      <div
        style={{
          position: "absolute",
          top: coverTop + coverSize + 120,
          left: 0,
          right: 0,
          textAlign: "center",
          opacity: fadeIn,
        }}
      >
        <span
          style={{
            fontSize: 28,
            fontFamily: "'Pretendard Variable', 'Pretendard', sans-serif",
            fontWeight: 400,
            color: "#a0a0a0",
          }}
        >
          Shorts Generator
        </span>
      </div>

      {/* Progress bar */}
      <div
        style={{
          position: "absolute",
          top: coverTop + coverSize + 200,
          left: (width - barWidth) / 2,
          width: barWidth,
          height: barHeight,
          borderRadius: barHeight / 2,
          backgroundColor: "rgba(255,255,255,0.2)",
          opacity: fadeIn,
        }}
      >
        <div
          style={{
            width: `${progress * 100}%`,
            height: "100%",
            borderRadius: barHeight / 2,
            backgroundColor: "#ffffff",
          }}
        />
      </div>

      {/* Playback controls */}
      <div
        style={{
          position: "absolute",
          top: coverTop + coverSize + 260,
          left: 0,
          right: 0,
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          gap: 80,
          opacity: fadeIn,
        }}
      >
        <span style={{ fontSize: 60, color: "#ffffff", fontFamily: "sans-serif" }}>◁◁</span>
        <span style={{ fontSize: 60, color: "#ffffff", fontFamily: "sans-serif" }}>▶</span>
        <span style={{ fontSize: 60, color: "#ffffff", fontFamily: "sans-serif" }}>▷▷</span>
      </div>
    </AbsoluteFill>
  );
};
