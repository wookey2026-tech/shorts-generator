import React from "react";
import { AbsoluteFill, Img, interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";

export const SlidePolaroid: React.FC<{ imageUrl: string; text: string; subtitleStyle: string }> = ({
  imageUrl, text,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const drop = spring({ frame: frame - 3, fps, config: { damping: 30, stiffness: 120 } });
  const rotate = interpolate(drop, [0, 1], [-8, 2]);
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
          {/* Photo area */}
          <div style={{ width: 690, height: 690, overflow: "hidden", backgroundColor: "#eee" }}>
            {imageUrl ? (
              <Img src={imageUrl} style={{ width: "100%", height: "100%", objectFit: "cover" }} />
            ) : (
              <div style={{ width: "100%", height: "100%", background: "linear-gradient(135deg, #ffecd2, #fcb69f)" }} />
            )}
          </div>

          {/* Caption area */}
          <div style={{
            marginTop: 25,
            color: "#333",
            fontSize: 42,
            fontWeight: 700,
            fontFamily: "'Noto Sans KR', 'Inter', sans-serif",
            textAlign: "center",
            lineHeight: 1.4,
            wordBreak: "keep-all",
          }}>
            {text}
          </div>
        </div>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};
