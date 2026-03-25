import React from "react";
import { AbsoluteFill, Img, interpolate, useCurrentFrame, useVideoConfig } from "remotion";

export const SlideNeonCity: React.FC<{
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
  const { durationInFrames } = useVideoConfig();

  const scale = interpolate(frame, [0, durationInFrames], [1.0, 1.05], { extrapolateRight: "clamp" });
  const cyan = "#00f5ff";
  const magenta = "#ff00ff";
  const textOpacity = interpolate(frame, [10, 25], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });

  // Glitch: RGB shift (deterministic, no Math.random)
  const glitchActive = frame % 30 < 3;
  const glitchX = glitchActive ? ((frame * 7 + 3) % 12 - 6) : 0;
  const glitchY = glitchActive ? ((frame * 11 + 5) % 8 - 4) : 0;

  // Scan lines
  const scanOpacity = 0.06 + (frame % 4 === 0 ? 0.03 : 0);

  // Neon line pulse
  const pulse = 0.7 + Math.sin(frame * 0.12) * 0.3;
  const lineWidth = interpolate(frame, [5, 30], [0, 1080], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });

  return (
    <AbsoluteFill style={{
      backgroundColor: "#040010", overflow: "hidden",
      transform: glitchActive ? `translate(${glitchX}px, ${glitchY}px)` : undefined,
    }}>
      {/* Fullscreen image */}
      {imageUrl ? (
        <Img src={imageUrl} style={{ width: "100%", height: "100%", objectFit: "cover", transform: `scale(${scale})` }} />
      ) : (
        <AbsoluteFill style={{ background: "linear-gradient(180deg, #040010 0%, #0a001a 60%, #000510 100%)" }} />
      )}

      {/* Glitch RGB shift layers */}
      {glitchActive && imageUrl && (
        <>
          <Img src={imageUrl} style={{
            position: "absolute", inset: 0, width: "100%", height: "100%", objectFit: "cover",
            transform: `scale(${scale}) translate(${glitchX}px, ${glitchY}px)`,
            opacity: 0.4, mixBlendMode: "screen",
            filter: "hue-rotate(90deg)",
          }} />
          <Img src={imageUrl} style={{
            position: "absolute", inset: 0, width: "100%", height: "100%", objectFit: "cover",
            transform: `scale(${scale}) translate(${-glitchX}px, ${-glitchY}px)`,
            opacity: 0.3, mixBlendMode: "screen",
            filter: "hue-rotate(-90deg)",
          }} />
        </>
      )}

      {/* Scan lines overlay */}
      <AbsoluteFill style={{
        background: "repeating-linear-gradient(0deg, transparent, transparent 3px, rgba(0,0,0,0.15) 3px, rgba(0,0,0,0.15) 4px)",
        opacity: scanOpacity, pointerEvents: "none",
      }} />

      {/* Neon line */}
      <div style={{
        position: "absolute", bottom: 230, left: "50%", transform: "translateX(-50%)",
        width: lineWidth, height: 2,
        background: `linear-gradient(90deg, ${magenta}, ${cyan})`,
        opacity: pulse,
        boxShadow: `0 0 8px ${cyan}, 0 0 16px ${magenta}`,
      }} />

      {/* Text with neon glow + glitch offset */}
      <div style={{
        position: "absolute", bottom: 100, left: 50, right: 50,
        opacity: textOpacity,
        transform: glitchActive ? `translateX(${glitchX * 2}px)` : undefined,
      }}>
        <div style={{
          fontSize: 66, fontWeight: 900, fontFamily: "'Black Han Sans', sans-serif",
          color: "#fff", textAlign: "center" as const, lineHeight: 1.3,
          wordBreak: "keep-all" as const,
          textShadow: `0 0 10px ${cyan}, 0 0 30px ${cyan}88, 0 0 60px ${magenta}55, 0 2px 8px rgba(0,0,0,0.8)`,
        }}>
          {text}
        </div>
        {/* Glitch text duplicate */}
        {glitchActive && (
          <div style={{
            position: "absolute", inset: 0,
            fontSize: 66, fontWeight: 900, fontFamily: "'Black Han Sans', sans-serif",
            color: magenta, textAlign: "center" as const, lineHeight: 1.3,
            wordBreak: "keep-all" as const, opacity: 0.5,
            transform: `translate(${glitchX}px, ${glitchY}px)`,
            mixBlendMode: "screen",
          }}>
            {text}
          </div>
        )}
      </div>
    </AbsoluteFill>
  );
};
