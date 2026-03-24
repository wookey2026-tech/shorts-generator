import React, { useMemo } from "react";
import { AbsoluteFill, Img, interpolate, useCurrentFrame, useVideoConfig } from "remotion";

export const SlideStarwarsCrawl: React.FC<{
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
}> = ({ imageUrl, text, subtitleFontSize, subtitleColor, slideIndex, subtitleDelay, subtitleRotation, subtitlePixelY }) => {
  const frame = useCurrentFrame();
  const { durationInFrames } = useVideoConfig();

  const stars = useMemo(
    () =>
      Array.from({ length: 200 }, (_, i) => ({
        x: (i * 7919 + 1337) % 1080,
        y: (i * 6271 + 4219) % 1920,
        size: 1 + (i % 3),
        phase: (i * 31) % 100,
      })),
    [],
  );

  const crawlY = interpolate(frame, [0, durationInFrames], [120, -280], {
    extrapolateRight: "clamp",
  });
  const fadeIn = interpolate(frame, [0, 30], [0, 1], {
    extrapolateRight: "clamp",
  });

  return (
    <AbsoluteFill style={{ backgroundColor: "#000", overflow: "hidden" }}>
      {/* Starfield */}
      {stars.map((s, i) => (
        <div
          key={i}
          style={{
            position: "absolute",
            left: s.x,
            top: s.y,
            width: s.size,
            height: s.size,
            borderRadius: "50%",
            backgroundColor: "#fff",
            opacity:
              0.3 + Math.abs(Math.sin((frame + s.phase) * 0.06)) * 0.7,
          }}
        />
      ))}

      {/* Faint background image */}
      {imageUrl && (
        <Img
          src={imageUrl}
          style={{
            width: "100%",
            height: "100%",
            objectFit: "cover",
            opacity: 0.1,
            filter: "brightness(0.3) saturate(0.5)",
          }}
        />
      )}

      {/* 3D Perspective crawl */}
      <div
        style={{
          position: "absolute",
          inset: 0,
          perspective: 350,
          perspectiveOrigin: "50% 100%",
          overflow: "hidden",
        }}
      >
        <div
          style={{
            position: "absolute",
            left: "8%",
            right: "8%",
            top: `${crawlY}%`,
            transformOrigin: "50% 100%",
            transform: "rotateX(25deg)",
            opacity: fadeIn,
          }}
        >
          <p
            style={{
              color: subtitleColor || "#FFE81F",
              fontFamily: "'Noto Sans KR', Arial, Helvetica, sans-serif",
              fontSize: subtitleFontSize || 54,
              fontWeight: 700,
              lineHeight: 1.7,
              textAlign: "center",
              letterSpacing: 2,
              textShadow: "0 0 20px rgba(255,232,31,0.3)",
              wordBreak: "keep-all",
            }}
          >
            {text}
          </p>
        </div>
      </div>

      {/* Top gradient */}
      <div
        style={{
          position: "absolute",
          top: 0,
          left: 0,
          right: 0,
          height: 350,
          background: "linear-gradient(180deg, #000 0%, transparent 100%)",
          pointerEvents: "none",
        }}
      />
      {/* Bottom gradient */}
      <div
        style={{
          position: "absolute",
          bottom: 0,
          left: 0,
          right: 0,
          height: 200,
          background: "linear-gradient(0deg, #000 0%, transparent 100%)",
          pointerEvents: "none",
        }}
      />
    </AbsoluteFill>
  );
};
