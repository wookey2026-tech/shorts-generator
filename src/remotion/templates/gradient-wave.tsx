import React from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import { SubtitleRenderer } from "../subtitles/SubtitleRenderer";
import { CameraMove, detectCameraPreset } from "../camera/CameraMove";
import type { SubtitleStyle } from "../types";

export const SlideGradientWave: React.FC<{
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

  // Wave shapes moving
  const wave1Y = Math.sin(frame * 0.05) * 30;
  const wave2Y = Math.cos(frame * 0.04) * 25;

  return (
    <AbsoluteFill style={{ overflow: "hidden" }}>
      {/* Camera move + brightness/saturation filter */}
      <div style={{ position: "absolute", inset: 0, filter: "brightness(0.5) saturate(1.4)" }}>
        <CameraMove imageUrl={imageUrl} preset={detectCameraPreset(prompt || "")} />
      </div>

      {/* Animated wave overlays */}
      <div style={{
        position: "absolute", bottom: wave1Y + 300, left: -100, right: -100, height: 600,
        background: "rgba(255,255,255,0.06)",
        borderRadius: "50%",
        transform: "scaleX(2)",
      }} />
      <div style={{
        position: "absolute", bottom: wave2Y + 200, left: -100, right: -100, height: 500,
        background: "rgba(0,0,0,0.1)",
        borderRadius: "50%",
        transform: "scaleX(2.5)",
      }} />

      {/* Dark overlay for text readability */}
      <AbsoluteFill style={{ background: "linear-gradient(transparent 30%, rgba(0,0,0,0.6) 100%)" }} />

      <SubtitleRenderer
        text={text}
        style={subtitleStyle as SubtitleStyle}
        fontSize={subtitleFontSize || 68}
        color={subtitleColor}
        position={subtitlePosition}
        strokeWidth={14}
      />
    </AbsoluteFill>
  );
};
