import React from "react";
import { AbsoluteFill, Img, interpolate, useCurrentFrame, useVideoConfig } from "remotion";
import { SubtitleRenderer } from "../subtitles/SubtitleRenderer";
import type { SubtitleStyle } from "../types";

export const SlideCanvaClean: React.FC<{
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
  const { durationInFrames } = useVideoConfig();
  const scale = interpolate(frame, [0, durationInFrames], [1, 1.06], { extrapolateRight: "clamp" });
  const barWidth = interpolate(frame, [8, 35], [0, 100], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });

  return (
    <AbsoluteFill style={{ backgroundColor: "#fafafa", overflow: "hidden" }}>
      {imageUrl ? (
        <Img src={imageUrl} style={{ width: "100%", height: "80%", objectFit: "cover", transform: `scale(${scale})` }} />
      ) : (
        <div style={{ width: "100%", height: "80%", background: "linear-gradient(135deg, #a8edea 0%, #fed6e3 100%)" }} />
      )}
      <AbsoluteFill style={{ justifyContent: "flex-end" }}>
        <div style={{ width: "100%", height: "20%", backgroundColor: "#fff", display: "flex", flexDirection: "column", justifyContent: "center", alignItems: "center", position: "relative" }}>
          <div style={{ position: "absolute", top: 0, left: "50%", transform: "translateX(-50%)", width: `${barWidth}%`, maxWidth: 120, height: 4, backgroundColor: "#6366f1", borderRadius: 2 }} />
        </div>
      </AbsoluteFill>
      <SubtitleRenderer
        text={text}
        style={subtitleStyle as SubtitleStyle}
        fontSize={72}
        color="#1a1a2e"
        position="center"
        fontFamily="'Black Han Sans', sans-serif"
        strokeWidth={0}
        delaySec={subtitleDelay}
        rotation={subtitleRotation}
        pixelY={subtitlePixelY}
      />
    </AbsoluteFill>
  );
};
