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
  slideIndex = 0, subtitleDelay, subtitleRotation, subtitlePixelY,
}) => {
  const frame = useCurrentFrame();
  const { fps, durationInFrames } = useVideoConfig();

  // Image drifts slowly (parallax background — less movement)
  // Alternate direction per slide: even→up, odd→down
  const dir = slideIndex % 2 === 0 ? -1 : 1;
  const imgY = interpolate(frame, [0, durationInFrames], [0, dir * 40], { extrapolateRight: "clamp" });
  const imgScale = interpolate(frame, [0, durationInFrames], [1.12, 1.2], { extrapolateRight: "clamp" });

  // Text slides in from bottom (foreground — more movement)
  const sp = spring({ frame: frame - 5, fps, config: { damping: 120, stiffness: 70 } });
  const textY = interpolate(sp, [0, 1], [300, 0]);
  const textOpacity = interpolate(frame, [5, 22], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });

  return (
    <AbsoluteFill style={{ backgroundColor: "#050510", overflow: "hidden" }}>
      {/* Background image — no filter, no overlay */}
      {imageUrl ? (
        <div style={{
          position: "absolute", inset: 0,
          transform: `translateY(${imgY}px) scale(${imgScale})`,
        }}>
          <Img src={imageUrl} style={{
            width: "100%", height: "100%", objectFit: "cover",
          }} />
        </div>
      ) : (
        <AbsoluteFill style={{ background: "linear-gradient(160deg, #050510 0%, #0a0520 100%)" }} />
      )}

      {/* Foreground text — slides in with parallax offset */}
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
          strokeWidth={16}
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
