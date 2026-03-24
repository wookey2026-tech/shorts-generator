import React from "react";
import { AbsoluteFill, Img, interpolate, useCurrentFrame, useVideoConfig } from "remotion";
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
  const { durationInFrames } = useVideoConfig();

  const imgScale = interpolate(frame, [0, durationInFrames], [1.0, 1.03], { extrapolateRight: "clamp" });
  const imgOpacity = interpolate(frame, [0, 15], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });

  return (
    <AbsoluteFill style={{ backgroundColor: "#ffffff", overflow: "hidden" }}>
      {/* Image area - top 70% */}
      {imageUrl ? (
        <div style={{
          position: "absolute",
          top: 0, left: 0, right: 0,
          height: "70%",
          overflow: "hidden",
        }}>
          <Img src={imageUrl} style={{
            width: "100%", height: "100%", objectFit: "cover",
            transform: `scale(${imgScale})`,
            opacity: imgOpacity,
          }} />
        </div>
      ) : null}

      {/* White subtitle area - bottom 30% */}
      <div style={{
        position: "absolute",
        bottom: 0, left: 0, right: 0,
        height: "30%",
        backgroundColor: "#ffffff",
      }}>
        <SubtitleRenderer
          text={text}
          style={subtitleStyle as SubtitleStyle}
          fontSize={56}
          color="#1a1a2e"
          position="center"
          fontFamily="'Noto Sans KR', sans-serif"
          strokeWidth={0}
          slideIndex={slideIndex}
          delaySec={subtitleDelay}
          rotation={subtitleRotation}
          pixelY={subtitlePixelY}
        />
      </div>
    </AbsoluteFill>
  );
};
