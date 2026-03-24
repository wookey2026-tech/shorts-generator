import React from "react";
import { AbsoluteFill, Img, interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";

export const SlideMagazine: React.FC<{ imageUrl: string; text: string; subtitleStyle: string }> = ({
  imageUrl, text,
}) => {
  const frame = useCurrentFrame();
  const { fps, durationInFrames } = useVideoConfig();

  const enter = spring({ frame: frame - 5, fps, config: { damping: 200 }, durationInFrames: 10 });
  const textX = interpolate(enter, [0, 1], [-500, 0]);
  const lineH = interpolate(frame, [3, 20], [0, 250], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const scale = interpolate(frame, [0, durationInFrames], [1, 1.06], { extrapolateRight: "clamp" });

  return (
    <AbsoluteFill style={{ backgroundColor: "#111", overflow: "hidden" }}>
      {/* Full bleed image */}
      {imageUrl ? (
        <Img src={imageUrl} style={{ width: "100%", height: "100%", objectFit: "cover", transform: `scale(${scale})` }} />
      ) : (
        <AbsoluteFill style={{ background: "linear-gradient(135deg, #2d2d2d 0%, #1a1a1a 100%)" }} />
      )}

      {/* Dark gradient for text area */}
      <AbsoluteFill style={{ background: "linear-gradient(to right, rgba(0,0,0,0.85) 0%, rgba(0,0,0,0.4) 60%, transparent 100%)" }} />

      {/* Magazine layout - left aligned */}
      <AbsoluteFill style={{ justifyContent: "center", paddingLeft: 60, paddingRight: 200 }}>
        {/* Accent vertical line */}
        <div style={{
          width: 5, height: lineH, backgroundColor: "#f5c518",
          position: "absolute", left: 40, top: "50%", transform: "translateY(-50%)",
        }} />

        {/* Text block */}
        <div style={{ transform: `translateX(${textX}px)`, paddingLeft: 20 }}>
          <div style={{
            color: "#f5c518", fontSize: 24, fontWeight: 700,
            fontFamily: "'Inter', sans-serif", letterSpacing: 6,
            textTransform: "uppercase", marginBottom: 20,
          }}>
            FEATURED
          </div>
          <div style={{
            color: "#fff", fontSize: 64, fontWeight: 800,
            fontFamily: "'Noto Sans KR', 'Inter', sans-serif",
            lineHeight: 1.2, wordBreak: "keep-all",
          }}>
            {text}
          </div>
        </div>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};
