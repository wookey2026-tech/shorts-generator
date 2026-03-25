import React, { useMemo } from "react";
import { AbsoluteFill, Img, interpolate, useCurrentFrame, useVideoConfig } from "remotion";

export const SlideStarwarsCrawl: React.FC<{
  imageUrl: string; text: string; subtitleStyle: string;
  prompt?: string; subtitleFontSize?: number; subtitleColor?: string;
  subtitlePosition?: "bottom" | "center" | "top"; slideIndex?: number;
  subtitleDelay?: number; subtitleRotation?: number; subtitlePixelY?: number | null;
}> = ({ imageUrl, text }) => {
  const frame = useCurrentFrame();
  const { durationInFrames } = useVideoConfig();

  // Stars
  const stars = useMemo(() => Array.from({ length: 120 }).map((_, i) => ({
    x: ((i * 73 + 17) % 1080),
    y: ((i * 47 + 31) % 1920),
    size: 1 + ((i * 37) % 3),
    opacity: 0.3 + ((i * 19) % 7) / 10,
  })), []);

  // Crawl text moves bottom → top
  const textY = interpolate(frame, [0, durationInFrames], [110, -30]);
  const textOpacity = interpolate(frame, [0, 15, durationInFrames - 10, durationInFrames], [0, 1, 1, 0], {
    extrapolateLeft: "clamp", extrapolateRight: "clamp",
  });

  return (
    <AbsoluteFill style={{ backgroundColor: "#000", overflow: "hidden" }}>
      {/* Star field */}
      {stars.map((s, i) => (
        <div key={i} style={{
          position: "absolute", left: s.x, top: s.y,
          width: s.size, height: s.size, borderRadius: "50%",
          backgroundColor: "#fff", opacity: s.opacity,
        }} />
      ))}

      {/* Perspective crawl */}
      <div style={{
        position: "absolute", inset: 0,
        perspective: 350, perspectiveOrigin: "50% 100%",
        overflow: "hidden",
      }}>
        <div style={{
          position: "absolute", left: 80, right: 80,
          top: `${textY}%`,
          transform: "rotateX(25deg)",
          transformOrigin: "50% 100%",
          opacity: textOpacity,
        }}>
          <div style={{
            fontSize: 68, fontWeight: 900, fontFamily: "'Black Han Sans', sans-serif",
            color: "#ffd700", textAlign: "center" as const, lineHeight: 1.6,
            wordBreak: "keep-all" as const,
            textShadow: "0 0 20px rgba(255,215,0,0.4)",
          }}>
            {text}
          </div>
        </div>
      </div>
    </AbsoluteFill>
  );
};
