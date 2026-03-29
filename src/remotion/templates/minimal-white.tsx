import React from "react";
import { AbsoluteFill, Img, interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { SubtitleRenderer } from "../subtitles/SubtitleRenderer";
import type { SubtitleStyle } from "../types";

export const SlideMinimalWhite: React.FC<{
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
  const { fps, durationInFrames, width, height } = useVideoConfig();

  // Image subtle zoom
  const imgScale = interpolate(frame, [0, durationInFrames], [1.0, 1.03], { extrapolateRight: "clamp" });
  const imgOpacity = interpolate(frame, [0, 12], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });

  // Profile bar fade in
  const profileOpacity = interpolate(frame, [0, 8], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });

  // Square image sizing — centered with padding
  const padding = 48;
  const squareSize = width - padding * 2;
  const profileBarHeight = 72;
  const topOffset = profileBarHeight + 24;

  return (
    <AbsoluteFill style={{ backgroundColor: "#ffffff", overflow: "hidden" }}>
      {/* Profile bar */}
      <div style={{
        position: "absolute",
        top: 0,
        left: 0,
        right: 0,
        height: profileBarHeight,
        display: "flex",
        alignItems: "center",
        paddingLeft: padding,
        gap: 14,
        opacity: profileOpacity,
      }}>
        {/* Profile icon circle */}
        <div style={{
          width: 40,
          height: 40,
          borderRadius: "50%",
          background: "linear-gradient(135deg, #833ab4, #fd1d1d, #fcb045)",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
        }}>
          <div style={{
            width: 36,
            height: 36,
            borderRadius: "50%",
            backgroundColor: "#fff",
            border: "2px solid #fff",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
          }}>
            <div style={{
              width: 32,
              height: 32,
              borderRadius: "50%",
              backgroundColor: "#e0e0e0",
            }} />
          </div>
        </div>
        <span style={{
          fontSize: 28,
          fontFamily: "'Pretendard Variable', 'Pretendard', sans-serif",
          fontWeight: 600,
          color: "#262626",
        }}>
          @shorts_creator
        </span>
      </div>

      {/* Square image area */}
      {imageUrl ? (
        <div style={{
          position: "absolute",
          top: topOffset,
          left: padding,
          width: squareSize,
          height: squareSize,
          overflow: "hidden",
          borderRadius: 4,
        }}>
          <Img src={imageUrl} style={{
            width: "100%", height: "100%", objectFit: "cover",
            transform: `scale(${imgScale})`,
            opacity: imgOpacity,
          }} />
        </div>
      ) : null}

      <SubtitleRenderer
        text={text}
        style={subtitleStyle as SubtitleStyle}
        fontSize={subtitleFontSize ?? 60}
        color={subtitleColor ?? "#262626"}
        position={subtitlePosition ?? "bottom"}
        fontFamily="'Pretendard Variable', 'Pretendard', sans-serif"
        strokeWidth={0}
        slideIndex={slideIndex}
        delaySec={subtitleDelay}
        rotation={subtitleRotation}
        pixelY={subtitlePixelY}
      />
    </AbsoluteFill>
  );
};
