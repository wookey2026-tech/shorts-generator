import React from "react";
import { AbsoluteFill, interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { CameraMove, detectCameraPreset } from "../camera/CameraMove";
import { SubtitleRenderer } from "../subtitles/SubtitleRenderer";
import type { SubtitleStyle } from "../types";

export const SlideMagazine: React.FC<{
  imageUrl: string;
  text: string;
  subtitleStyle: string;
  prompt?: string;
  subtitleFontSize?: number;
  subtitleColor?: string;
  subtitlePosition?: "bottom" | "center" | "top";
}> = ({
  imageUrl, text, subtitleStyle, prompt, subtitleFontSize, subtitleColor, subtitlePosition,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const enter = spring({ frame: frame - 5, fps, config: { damping: 200 }, durationInFrames: 10 });
  const textX = interpolate(enter, [0, 1], [-500, 0]);
  const lineH = interpolate(frame, [3, 20], [0, 250], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });

  return (
    <AbsoluteFill style={{ backgroundColor: "#111" }}>
      <CameraMove imageUrl={imageUrl} preset={detectCameraPreset(prompt || "")}>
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
            <SubtitleRenderer
              text={text}
              style={subtitleStyle as SubtitleStyle}
              fontSize={subtitleFontSize || 64}
              color={subtitleColor || "#fff"}
              position={subtitlePosition || "center"}
              strokeWidth={0}
            />
          </div>
        </AbsoluteFill>
      </CameraMove>
    </AbsoluteFill>
  );
};
