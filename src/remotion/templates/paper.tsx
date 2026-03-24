import React from "react";
import { AbsoluteFill, Img, interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { SubtitleRenderer } from "../subtitles/SubtitleRenderer";
import type { SubtitleStyle } from "../types";

export const SlidePaper: React.FC<{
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
  const { fps } = useVideoConfig();

  const sp = spring({ frame: frame - 5, fps, config: { damping: 100, stiffness: 60 } });
  const photoY = interpolate(sp, [0, 1], [60, 0]);
  const photoOpacity = interpolate(frame, [5, 18], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });

  // Alternate tilt direction per slide
  const tilt = slideIndex % 2 === 0 ? -2 : 2.5;

  return (
    <AbsoluteFill style={{ backgroundColor: "#f5f0e1", overflow: "hidden" }}>
      {/* Photo with tape - no overlay */}
      {imageUrl ? (
        <div style={{
          position: "absolute",
          top: "8%", left: "8%", right: "8%", bottom: "25%",
          transform: `translateY(${photoY}px) rotate(${tilt}deg)`,
          opacity: photoOpacity,
        }}>
          {/* White photo frame */}
          <div style={{
            width: "100%", height: "100%",
            backgroundColor: "#fff",
            padding: 16,
            boxShadow: "3px 5px 20px rgba(0,0,0,0.15)",
          }}>
            <Img src={imageUrl} style={{
              width: "100%", height: "100%", objectFit: "cover",
            }} />
          </div>

          {/* Tape strips */}
          <div style={{
            position: "absolute", top: -12, left: "20%",
            width: 80, height: 28,
            backgroundColor: "rgba(255,235,180,0.7)",
            transform: "rotate(-8deg)",
            borderRadius: 2,
          }} />
          <div style={{
            position: "absolute", top: -10, right: "15%",
            width: 70, height: 28,
            backgroundColor: "rgba(255,235,180,0.7)",
            transform: "rotate(5deg)",
            borderRadius: 2,
          }} />
        </div>
      ) : (
        <AbsoluteFill style={{ background: "linear-gradient(160deg, #f5edd8 0%, #ede0c4 100%)" }} />
      )}

      <SubtitleRenderer
        text={text}
        style={subtitleStyle as SubtitleStyle}
        fontSize={72}
        color="#2c2020"
        position="bottom"
        fontFamily="'Black Han Sans', sans-serif"
        strokeWidth={0}
        slideIndex={slideIndex}
        delaySec={subtitleDelay}
        rotation={subtitleRotation}
        pixelY={subtitlePixelY}
      />
    </AbsoluteFill>
  );
};
