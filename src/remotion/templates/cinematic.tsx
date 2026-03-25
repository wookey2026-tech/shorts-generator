import React from "react";
import { AbsoluteFill, Img, interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";

export const SlideCinematic: React.FC<{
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
}> = ({ imageUrl, text }) => {
  const frame = useCurrentFrame();
  const { fps, durationInFrames, width } = useVideoConfig();

  // Slow Ken Burns zoom
  const scale = interpolate(frame, [0, durationInFrames], [1, 1.06], { extrapolateRight: "clamp" });

  // Letterbox slide-in: 0px → 80px with spring
  const letterboxSpring = spring({ frame, fps, config: { damping: 80, stiffness: 100, mass: 0.8 }, durationInFrames: 25 });
  const letterboxH = interpolate(letterboxSpring, [0, 1], [0, 80]);

  // Subtitle fade-in
  const textOpacity = interpolate(frame, [10, 25], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });

  // Lens flare: horizontal light streak moving left → right across the frame
  const flareX = interpolate(frame, [5, durationInFrames * 0.7], [-400, width + 400], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const flareOpacity = interpolate(frame, [5, 15, durationInFrames * 0.5, durationInFrames * 0.7], [0, 0.35, 0.25, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });

  return (
    <AbsoluteFill style={{ backgroundColor: "#000", overflow: "hidden" }}>
      {/* Full image - must be 60%+ visible */}
      {imageUrl ? (
        <Img src={imageUrl} style={{ width: "100%", height: "100%", objectFit: "cover", transform: `scale(${scale})` }} />
      ) : (
        <AbsoluteFill style={{ background: "linear-gradient(135deg, #0f0c29 0%, #302b63 50%, #24243e 100%)" }} />
      )}

      {/* Teal & Orange color grading overlay - very subtle 15% */}
      <AbsoluteFill style={{
        background: "linear-gradient(180deg, rgba(0,128,128,0.15) 0%, rgba(255,140,0,0.15) 100%)",
        mixBlendMode: "overlay",
      }} />

      {/* Horizontal lens flare light streak */}
      <div style={{
        position: "absolute",
        top: "38%",
        left: flareX,
        width: 600,
        height: 3,
        background: "linear-gradient(90deg, transparent 0%, rgba(255,245,200,0.9) 30%, rgba(255,255,255,1) 50%, rgba(255,245,200,0.9) 70%, transparent 100%)",
        opacity: flareOpacity,
        filter: "blur(2px)",
        boxShadow: "0 0 30px 10px rgba(255,245,200,0.3)",
      }} />

      {/* Letterbox bars - spring animated slide-in */}
      <div style={{ position: "absolute", top: 0, left: 0, right: 0, height: letterboxH, backgroundColor: "#000" }} />
      <div style={{ position: "absolute", bottom: 0, left: 0, right: 0, height: letterboxH, backgroundColor: "#000" }} />

      {/* Subtitle - just above bottom letterbox, textShadow for readability */}
      <div style={{
        position: "absolute",
        top: "50%",
        transform: "translateY(-50%)",
        left: 80,
        right: 80,
        opacity: textOpacity,
      }}>
        <div style={{
          fontSize: 72,
          fontWeight: 900,
          fontFamily: "'Black Han Sans', sans-serif",
          color: "#fff",
          textAlign: "center" as const,
          lineHeight: 1.3,
          wordBreak: "keep-all" as const,
          textShadow: "0 2px 8px rgba(0,0,0,0.9), 0 4px 24px rgba(0,0,0,0.7), 0 0 40px rgba(0,0,0,0.5)",
        }}>
          {text}
        </div>
      </div>
    </AbsoluteFill>
  );
};
