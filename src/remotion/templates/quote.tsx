import React from "react";
import { AbsoluteFill, Img, interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { SubtitleRenderer } from "../subtitles/SubtitleRenderer";
import type { SubtitleStyle } from "../types";

export const SlideQuote: React.FC<{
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
  const { fps } = useVideoConfig();

  const sp = spring({ frame: frame - 5, fps, config: { damping: 120, stiffness: 80 } });
  const scale = interpolate(sp, [0, 1], [0.75, 1]);
  const opacity = interpolate(frame, [5, 22], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });

  const markOpacity = interpolate(frame, [0, 18], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const markScale = interpolate(frame, [0, 18], [1.4, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });

  return (
    <AbsoluteFill style={{ overflow: "hidden" }}>
      {imageUrl ? (
        <Img src={imageUrl} style={{ width: "100%", height: "100%", objectFit: "cover", filter: "brightness(0.55) saturate(0.6)" }} />
      ) : (
        <AbsoluteFill style={{ background: "linear-gradient(135deg, #1a0533 0%, #2d1b69 50%, #0f2027 100%)" }} />
      )}

      {/* Gradient overlay */}
      <AbsoluteFill style={{ background: "linear-gradient(135deg, rgba(100,0,150,0.25) 0%, rgba(0,20,80,0.25) 100%)" }} />

      {/* Centered content */}
      <AbsoluteFill style={{ display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", padding: "0 80px" }}>
        {/* Opening quotation mark */}
        <div style={{
          fontSize: 180,
          lineHeight: 1,
          color: "rgba(255,255,255,0.18)",
          fontFamily: "Georgia, 'Times New Roman', serif",
          alignSelf: "flex-start",
          marginLeft: 40,
          marginBottom: -60,
          opacity: markOpacity,
          transform: `scale(${markScale})`,
          transformOrigin: "top left",
        }}>
          「
        </div>

        {/* Text handled by SubtitleRenderer */}
        <div style={{
          width: "100%",
          opacity,
          transform: `scale(${scale})`,
          position: "relative",
          minHeight: 150,
        }}>
          <SubtitleRenderer
            text={text}
            style={subtitleStyle as SubtitleStyle}
            fontSize={subtitleFontSize || 62}
            color={subtitleColor || "#fff"}
            position={subtitlePosition || "center"}
            strokeWidth={0}
            delaySec={subtitleDelay}
            rotation={subtitleRotation}
            pixelY={subtitlePixelY}
          />
        </div>

        {/* Closing quotation mark */}
        <div style={{
          fontSize: 180,
          lineHeight: 1,
          color: "rgba(255,255,255,0.18)",
          fontFamily: "Georgia, 'Times New Roman', serif",
          alignSelf: "flex-end",
          marginRight: 40,
          marginTop: -60,
          opacity: markOpacity,
          transform: `scale(${markScale})`,
          transformOrigin: "bottom right",
        }}>
          」
        </div>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};
