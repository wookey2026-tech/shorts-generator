import React from "react";
import { AbsoluteFill, interpolate, useCurrentFrame } from "remotion";
import { SubtitleRenderer } from "../subtitles/SubtitleRenderer";
import { CameraMove, detectCameraPreset } from "../camera/CameraMove";
import type { SubtitleStyle } from "../types";

export const SlideCapcutBold: React.FC<{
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

  return (
    <AbsoluteFill style={{ backgroundColor: "#000" }}>
      <CameraMove imageUrl={imageUrl} preset={detectCameraPreset(prompt || "")}>
        <AbsoluteFill style={{ background: "linear-gradient(transparent 40%, rgba(0,0,0,0.85) 100%)" }} />
        <SubtitleRenderer
          text={text}
          style={subtitleStyle as SubtitleStyle}
          fontSize={subtitleFontSize || 72}
          color={subtitleColor}
          position={subtitlePosition}
          strokeWidth={16}
        />
        <AbsoluteFill style={{ justifyContent: "flex-end" }}>
          <div style={{ height: 6, background: "linear-gradient(90deg, #ff6b6b, #feca57, #48dbfb, #ff9ff3)", opacity: interpolate(frame, [0, 15], [0, 1], { extrapolateRight: "clamp" }) }} />
        </AbsoluteFill>
      </CameraMove>
    </AbsoluteFill>
  );
};
