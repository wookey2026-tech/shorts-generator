import React from "react";
import { AbsoluteFill, interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import type { SubtitleStyle } from "../types";

const GRADIENTS = [
  "linear-gradient(135deg, #667eea 0%, #764ba2 100%)",
  "linear-gradient(135deg, #f093fb 0%, #f5576c 100%)",
  "linear-gradient(135deg, #4facfe 0%, #00f2fe 100%)",
  "linear-gradient(135deg, #43e97b 0%, #38f9d7 100%)",
  "linear-gradient(135deg, #fa709a 0%, #fee140 100%)",
];

export const SlideFullText: React.FC<{ imageUrl: string; text: string; subtitleStyle: string }> = ({
  text, subtitleStyle,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  // Random gradient based on text hash
  const hash = text.split("").reduce((a, c) => a + c.charCodeAt(0), 0);
  const gradient = GRADIENTS[hash % GRADIENTS.length];

  const enter = spring({ frame: frame - 3, fps, config: { damping: 200 }, durationInFrames: 8 });
  const scale = interpolate(enter, [0, 1], [0.7, 1]);
  const opacity = interpolate(frame, [0, 12], [0, 1], { extrapolateRight: "clamp" });

  // Decorative line
  const lineWidth = interpolate(frame, [5, 25], [0, 200], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });

  return (
    <AbsoluteFill style={{ background: gradient, overflow: "hidden" }}>
      {/* Subtle pattern overlay */}
      <AbsoluteFill style={{ background: "radial-gradient(circle at 30% 50%, rgba(255,255,255,0.15) 0%, transparent 50%)" }} />

      {/* Big centered text */}
      <AbsoluteFill style={{ justifyContent: "center", alignItems: "center", padding: 80 }}>
        <div style={{
          color: "#fff",
          fontSize: 80,
          fontWeight: 900,
          fontFamily: "'Noto Sans KR', 'Inter', sans-serif",
          textAlign: "center",
          lineHeight: 1.3,
          opacity,
          transform: `scale(${scale})`,
          textShadow: "0 4px 40px rgba(0,0,0,0.3)",
          wordBreak: "keep-all",
        }}>
          {text}
        </div>

        {/* Decorative line below */}
        <div style={{
          width: lineWidth,
          height: 4,
          backgroundColor: "rgba(255,255,255,0.6)",
          borderRadius: 2,
          marginTop: 30,
        }} />
      </AbsoluteFill>
    </AbsoluteFill>
  );
};
