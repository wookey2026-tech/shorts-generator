import React from "react";
import { AbsoluteFill, Img, interpolate, useCurrentFrame, useVideoConfig } from "remotion";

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
}> = ({ imageUrl, text }) => {
  const frame = useCurrentFrame();
  const { durationInFrames, width, height } = useVideoConfig();

  // Image subtle zoom
  const imgScale = interpolate(frame, [0, durationInFrames], [1.0, 1.03], { extrapolateRight: "clamp" });
  const imgOpacity = interpolate(frame, [0, 12], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });

  // Profile bar fade in
  const profileOpacity = interpolate(frame, [0, 8], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });

  // Text fade in
  const textOpacity = interpolate(frame, [6, 18], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });

  const profileBarHeight = 72;
  const sidePadding = 40;
  const imageHeight = height * 0.6;
  const iconRowHeight = 64;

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
        justifyContent: "space-between",
        paddingLeft: sidePadding,
        paddingRight: sidePadding,
        opacity: profileOpacity,
      }}>
        <div style={{ display: "flex", alignItems: "center", gap: 14 }}>
          {/* Grey circle profile icon */}
          <div style={{
            width: 40,
            height: 40,
            borderRadius: "50%",
            backgroundColor: "#c7c7c7",
          }} />
          <span style={{
            fontSize: 28,
            fontFamily: "'Pretendard Variable', 'Pretendard', sans-serif",
            fontWeight: 600,
            color: "#262626",
          }}>
            @shorts
          </span>
        </div>
        {/* ··· menu */}
        <span style={{
          fontSize: 32,
          fontWeight: 700,
          color: "#262626",
          letterSpacing: 3,
          lineHeight: 1,
        }}>
          ···
        </span>
      </div>

      {/* Full-width image */}
      {imageUrl ? (
        <div style={{
          position: "absolute",
          top: profileBarHeight,
          left: 0,
          width,
          height: imageHeight,
          overflow: "hidden",
        }}>
          <Img src={imageUrl} style={{
            width: "100%",
            height: "100%",
            objectFit: "cover",
            transform: `scale(${imgScale})`,
            opacity: imgOpacity,
          }} />
        </div>
      ) : null}

      {/* Action icons row: ♡ 💬 ↗ */}
      <div style={{
        position: "absolute",
        top: profileBarHeight + imageHeight,
        left: 0,
        right: 0,
        height: iconRowHeight,
        display: "flex",
        alignItems: "center",
        paddingLeft: sidePadding,
        gap: 28,
        opacity: textOpacity,
      }}>
        <span style={{ fontSize: 36, color: "#262626" }}>♡</span>
        <span style={{ fontSize: 34, color: "#262626" }}>💬</span>
        <span style={{ fontSize: 34, color: "#262626" }}>↗</span>
      </div>

      {/* Subtitle text — left-aligned, direct render */}
      <div style={{
        position: "absolute",
        top: profileBarHeight + imageHeight + iconRowHeight,
        left: sidePadding,
        right: sidePadding,
        bottom: 0,
        display: "flex",
        alignItems: "flex-start",
        opacity: textOpacity,
      }}>
        <span style={{
          fontSize: 48,
          fontFamily: "'Pretendard Variable', 'Pretendard', sans-serif",
          fontWeight: 500,
          color: "#000000",
          lineHeight: 1.4,
          textAlign: "left",
          wordBreak: "keep-all",
        }}>
          {text}
        </span>
      </div>
    </AbsoluteFill>
  );
};
