import React from "react";
import { AbsoluteFill, Img, interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";

export const SlideCube3D: React.FC<{
  imageUrl: string; text: string; subtitleStyle: string;
  prompt?: string; subtitleFontSize?: number; subtitleColor?: string;
  subtitlePosition?: "bottom" | "center" | "top"; slideIndex?: number;
  subtitleDelay?: number; subtitleRotation?: number; subtitlePixelY?: number | null;
}> = ({ imageUrl, text }) => {
  const frame = useCurrentFrame();
  const { fps, durationInFrames } = useVideoConfig();

  const rotY = interpolate(frame, [0, durationInFrames], [0, 360]);
  const rotX = interpolate(frame, [0, durationInFrames], [15, 35]);
  const s = spring({ frame, fps, config: { damping: 200, mass: 3 } });
  const cubeScale = interpolate(s, [0, 1], [0.3, 1]);
  const textOpacity = interpolate(frame, [10, 25], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });

  const faceSize = 220;
  const half = faceSize / 2;
  const colors = ["#6366f1", "#ec4899", "#f59e0b", "#10b981", "#3b82f6", "#8b5cf6"];

  const faces = [
    { transform: `translateZ(${half}px)`, bg: colors[0] },
    { transform: `rotateY(180deg) translateZ(${half}px)`, bg: colors[1] },
    { transform: `rotateY(90deg) translateZ(${half}px)`, bg: colors[2] },
    { transform: `rotateY(-90deg) translateZ(${half}px)`, bg: colors[3] },
    { transform: `rotateX(90deg) translateZ(${half}px)`, bg: colors[4] },
    { transform: `rotateX(-90deg) translateZ(${half}px)`, bg: colors[5] },
  ];

  return (
    <AbsoluteFill style={{ backgroundColor: "#0a0a1a", overflow: "hidden" }}>
      {/* Background image faded */}
      {imageUrl && (
        <Img src={imageUrl} style={{ width: "100%", height: "100%", objectFit: "cover", opacity: 0.15 }} />
      )}

      {/* CSS 3D Cube */}
      <AbsoluteFill style={{ perspective: 800, justifyContent: "center", alignItems: "center" }}>
        <div style={{
          width: faceSize, height: faceSize,
          transformStyle: "preserve-3d",
          transform: `rotateX(${rotX}deg) rotateY(${rotY}deg) scale(${cubeScale})`,
        }}>
          {faces.map((f, i) => (
            <div key={i} style={{
              position: "absolute", width: faceSize, height: faceSize,
              backgroundColor: f.bg, opacity: 0.85,
              border: "2px solid rgba(255,255,255,0.2)",
              transform: f.transform,
              backfaceVisibility: "visible",
              display: "flex", alignItems: "center", justifyContent: "center",
            }}>
              {imageUrl && i === 0 && (
                <Img src={imageUrl} style={{ width: "100%", height: "100%", objectFit: "cover" }} />
              )}
            </div>
          ))}
        </div>
      </AbsoluteFill>

      {/* Text */}
      <div style={{
        position: "absolute", bottom: 120, left: 50, right: 50,
        textAlign: "center" as const, opacity: textOpacity,
      }}>
        <div style={{
          fontSize: 56, fontWeight: 900, fontFamily: "'Black Han Sans', sans-serif",
          color: "#fff", lineHeight: 1.3, wordBreak: "keep-all" as const,
          textShadow: "0 2px 20px rgba(99,102,241,0.6), 0 4px 40px rgba(0,0,0,0.8)",
        }}>
          {text}
        </div>
      </div>
    </AbsoluteFill>
  );
};
