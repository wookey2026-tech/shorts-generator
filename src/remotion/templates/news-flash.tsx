import React from "react";
import { AbsoluteFill, Img, interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { SubtitleRenderer } from "../subtitles/SubtitleRenderer";
import type { SubtitleStyle } from "../types";

export const SlideNewsFlash: React.FC<{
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
  imageUrl, text, subtitleStyle, subtitleFontSize, subtitleColor, subtitlePosition, slideIndex = 0,
  subtitleDelay, subtitleRotation, subtitlePixelY,
}) => {
  const frame = useCurrentFrame();
  const { fps, durationInFrames } = useVideoConfig();
  const panX = interpolate(frame, [0, durationInFrames], [0, -30], { extrapolateRight: "clamp" });
  const bannerSpring = spring({ frame: frame - 5, fps, config: { damping: 100, stiffness: 150 } });
  // Alternate banner slide-in direction: even→from left, odd→from right
  const fromLeft = slideIndex % 2 === 0;
  const bannerX = interpolate(bannerSpring, [0, 1], [fromLeft ? -1100 : 1100, 0]);
  const flashOpacity = interpolate(frame, [0, 5, 10, 15], [1, 0, 1, 0], { extrapolateRight: "clamp" });

  return (
    <AbsoluteFill style={{ backgroundColor: "#0a0a1a", overflow: "hidden" }}>
      {imageUrl ? (
        <Img src={imageUrl} style={{ width: "110%", height: "100%", objectFit: "cover", transform: `translateX(${panX}px)` }} />
      ) : (
        <AbsoluteFill style={{ background: "linear-gradient(180deg, #1a1a3e 0%, #0a0a2e 100%)" }} />
      )}
      <AbsoluteFill style={{ background: "linear-gradient(transparent 55%, rgba(0,0,0,0.3) 90%)" }} />
      <AbsoluteFill style={{ justifyContent: "flex-end", paddingBottom: 350, paddingLeft: 50 }}>
        <div style={{ backgroundColor: "#e74c3c", color: "#fff", fontSize: 28, fontWeight: 900, fontFamily: "'Inter', sans-serif", padding: "8px 24px", display: "inline-block", width: "fit-content", letterSpacing: 4, opacity: frame > 15 ? 1 : flashOpacity }}>BREAKING</div>
      </AbsoluteFill>
      <AbsoluteFill style={{ justifyContent: "flex-end", paddingBottom: 150 }}>
        <div style={{
          transform: `translateX(${bannerX}px)`,
          backgroundColor: "rgba(10,10,30,0.9)",
          borderLeft: "6px solid #e74c3c",
          padding: "30px 50px",
          marginRight: 30,
          position: "relative",
          minHeight: 120,
        }}>
          <SubtitleRenderer
            text={text}
            style={subtitleStyle as SubtitleStyle}
            fontSize={subtitleFontSize || 56}
            color={subtitleColor || "#fff"}
            position={subtitlePosition || "center"}
            strokeWidth={0}
            delaySec={subtitleDelay}
            rotation={subtitleRotation}
            pixelY={subtitlePixelY}
          />
        </div>
      </AbsoluteFill>
      <AbsoluteFill style={{ justifyContent: "flex-end" }}>
        <div style={{ height: 60, backgroundColor: "#e74c3c", display: "flex", alignItems: "center", paddingLeft: 30 }}>
          <div style={{ color: "#fff", fontSize: 24, fontWeight: 700, letterSpacing: 2, transform: `translateX(${interpolate(frame, [0, durationInFrames], [1100, -600], { extrapolateRight: "clamp" })}px)`, whiteSpace: "nowrap" }}>
            SHORTS GENERATOR &bull; BREAKING NEWS &bull; LIVE
          </div>
        </div>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};
