import React, { useMemo } from "react";
import { AbsoluteFill, Img, interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";

export const SlideParticleText: React.FC<{
  imageUrl: string; text: string; subtitleStyle: string;
  prompt?: string; subtitleFontSize?: number; subtitleColor?: string;
  subtitlePosition?: "bottom" | "center" | "top"; slideIndex?: number;
  subtitleDelay?: number; subtitleRotation?: number; subtitlePixelY?: number | null;
}> = ({ imageUrl, text }) => {
  const frame = useCurrentFrame();
  const { fps, durationInFrames } = useVideoConfig();

  const colors = ["#ff6b6b", "#feca57", "#48dbfb", "#ff9ff3", "#6366f1", "#10b981"];

  const particles = useMemo(() => Array.from({ length: 100 }).map((_, i) => ({
    // Target: grid formation in center
    tx: 540 + ((i % 10) - 5) * 55,
    ty: 700 + (Math.floor(i / 10) - 5) * 55,
    // Start: scattered
    sx: ((i * 73 + 17) % 1080),
    sy: ((i * 47 + 31) % 1920),
    color: colors[i % colors.length],
    size: 10 + ((i * 13) % 8),
  })), []);

  // Converge then disperse
  const progress = spring({ frame, fps, config: { damping: 25, stiffness: 30, mass: 2 } });
  const disperse = interpolate(frame, [durationInFrames - 15, durationInFrames], [0, 1], {
    extrapolateLeft: "clamp", extrapolateRight: "clamp",
  });
  const textOpacity = interpolate(frame, [15, 30], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });

  return (
    <AbsoluteFill style={{ backgroundColor: "#0a0a14", overflow: "hidden" }}>
      {/* Background image very faded */}
      {imageUrl && (
        <Img src={imageUrl} style={{ width: "100%", height: "100%", objectFit: "cover", opacity: 0.1 }} />
      )}

      {/* Particles */}
      {particles.map((p, i) => {
        const eff = Math.max(0, progress - disperse);
        const x = p.sx + (p.tx - p.sx) * eff;
        const y = p.sy + (p.ty - p.sy) * eff;
        const float = Math.sin(frame * 0.04 + i * 0.3) * 8 * (1 - eff);

        return (
          <div key={i} style={{
            position: "absolute",
            left: x - p.size / 2,
            top: y + float - p.size / 2,
            width: p.size, height: p.size,
            borderRadius: "50%",
            backgroundColor: p.color,
            boxShadow: `0 0 ${p.size}px ${p.color}88, 0 0 ${p.size * 2}px ${p.color}44`,
          }} />
        );
      })}

      {/* Text */}
      <div style={{
        position: "absolute", bottom: 120, left: 50, right: 50,
        textAlign: "center" as const, opacity: textOpacity,
      }}>
        <div style={{
          fontSize: 56, fontWeight: 900, fontFamily: "'Black Han Sans', sans-serif",
          color: "#fff", lineHeight: 1.3, wordBreak: "keep-all" as const,
          textShadow: "0 0 15px rgba(255,107,107,0.5), 0 0 30px rgba(72,219,251,0.3)",
        }}>
          {text}
        </div>
      </div>
    </AbsoluteFill>
  );
};
