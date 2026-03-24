import React from "react";
import { AbsoluteFill, Img, interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { SubtitleRenderer } from "../subtitles/SubtitleRenderer";
import type { SubtitleStyle } from "../types";

export const SlideParallax: React.FC<{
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
}> = ({
  imageUrl, text, subtitleStyle, subtitleFontSize, subtitleColor, subtitlePosition,
  slideIndex, subtitleDelay, subtitleRotation, subtitlePixelY,
}) => {
  const frame = useCurrentFrame();
  const { fps, durationInFrames } = useVideoConfig();

  // Image drifts up slowly (parallax background layer — moves less than foreground)
  const imgY = interpolate(frame, [0, durationInFrames], [0, -40], { extrapolateRight: "clamp" });
  const imgScale = interpolate(frame, [0, durationInFrames], [1.1, 1.18], { extrapolateRight: "clamp" });

  // Text slides in from bottom (foreground layer — moves more)
  const sp = spring({ frame: frame - 5, fps, config: { damping: 120, stiffness: 70 } });
  const textY = interpolate(sp, [0, 1], [300, 0]);
  const textOpacity = interpolate(frame, [5, 22], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });

  // Depth overlay — slightly shifts opposite direction to enhance parallax feel
  const overlayY = interpolate(frame, [0, durationInFrames], [0, 20], { extrapolateRight: "clamp" });

  return (
    <AbsoluteFill style={{ backgroundColor: "#050510", overflow: "hidden" }}>
      {/* Background image layer — moves slowly */}
      {imageUrl ? (
        <div style={{
          position: "absolute", inset: 0,
          transform: `translateY(${imgY}px) scale(${imgScale})`,
        }}>
          <Img src={imageUrl} style={{
            width: "100%", height: "100%", objectFit: "cover",
            filter: "brightness(0.8)",
          }} />
        </div>
      ) : (
        <AbsoluteFill style={{ background: "linear-gradient(160deg, #050510 0%, #0a0520 100%)" }} />
      )}

      {/* Mid-layer depth gradient — moves at medium speed */}
      <AbsoluteFill style={{
        background: "radial-gradient(ellipse at 50% 40%, transparent 60%, rgba(0,0,0,0.3) 100%)",
        transform: `translateY(${overlayY * 0.5}px)`,
      }} />

      {/* Bottom gradient fade — anchored to bottom */}
      <AbsoluteFill style={{
        background: "linear-gradient(transparent 55%, rgba(0,0,0,0.4) 100%)",
      }} />

      {/* Foreground text layer — slides in from bottom (most movement) */}
      <div style={{
        position: "absolute",
        bottom: 0,
        left: 0,
        right: 0,
        transform: `translateY(${textY}px)`,
        opacity: textOpacity,
      }}>
        <SubtitleRenderer
          text={text}
          style={subtitleStyle as SubtitleStyle}
          fontSize={subtitleFontSize || 64}
          strokeWidth={14}
          color={subtitleColor || "#fff"}
          strokeColor="rgba(0,0,0,0.9)"
          position={subtitlePosition || "bottom"}
          delaySec={subtitleDelay}
          rotation={subtitleRotation}
          pixelY={subtitlePixelY}
        />
      </div>
    </AbsoluteFill>
  );
};
