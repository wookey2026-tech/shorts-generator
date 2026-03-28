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
}> = ({ imageUrl, text, subtitleStyle, subtitleFontSize, subtitleColor, subtitlePosition, slideIndex, subtitleDelay, subtitleRotation, subtitlePixelY }) => {
  const frame = useCurrentFrame();
  const { fps, durationInFrames } = useVideoConfig();

  const imgScale = interpolate(frame, [0, durationInFrames], [1, 1.05], { extrapolateRight: "clamp" });
  const sp = spring({ frame: frame - 5, fps, config: { damping: 200 }, durationInFrames: 12 });
  const textOpacity = interpolate(sp, [0, 1], [0, 1]);
  const lineWidth = interpolate(sp, [0, 1], [0, 200]);

  return (
    <AbsoluteFill style={{ overflow: "hidden" }}>
      {/* Fullscreen image */}
      {imageUrl ? (
        <Img src={imageUrl} style={{ width: "100%", height: "100%", objectFit: "cover", transform: `scale(${imgScale})` }} />
      ) : (
        <AbsoluteFill style={{ background: "linear-gradient(135deg, #1a0533 0%, #2d1b69 50%, #0f2027 100%)" }} />
      )}

      {/* Center card - semi-transparent dark plate */}
      <AbsoluteFill style={{ justifyContent: "center", alignItems: "center" }}>
        <div style={{
          width: "85%",
          backgroundColor: "rgba(0,0,0,0.55)",
          backdropFilter: "blur(4px)",
          padding: "60px 50px",
          opacity: textOpacity,
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
        }}>
          {/* Top line */}
          <div style={{ width: lineWidth, height: 2, backgroundColor: "rgba(255,255,255,0.5)", marginBottom: 40 }} />

          {/* Quote text */}
          <div style={{
            fontSize: 58,
            fontWeight: 900,
            fontFamily: "'Pretendard Variable', 'Pretendard', sans-serif",
            color: "#fff",
            textAlign: "center" as const,
            lineHeight: 1.4,
            wordBreak: "keep-all" as const,
          }}>
            {text}
          </div>

          {/* Bottom line */}
          <div style={{ width: lineWidth, height: 2, backgroundColor: "rgba(255,255,255,0.5)", marginTop: 40 }} />
        </div>
      </AbsoluteFill>
      <SubtitleRenderer text={text} style={subtitleStyle as SubtitleStyle} fontSize={72} color='#fff' position='bottom' fontFamily="'Pretendard Variable', 'Pretendard', sans-serif" strokeWidth={16} />
    </AbsoluteFill>
  );
};
