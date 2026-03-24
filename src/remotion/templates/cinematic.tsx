import React from "react";
import { AbsoluteFill } from "remotion";
import { SubtitleRenderer } from "../subtitles/SubtitleRenderer";
import { CameraMove, detectCameraPreset } from "../camera/CameraMove";
import type { SubtitleStyle } from "../types";

export const SlideCinematic: React.FC<{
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
  return (
    <AbsoluteFill style={{ backgroundColor: "#000" }}>
      <CameraMove imageUrl={imageUrl} preset={detectCameraPreset(prompt || "")}>
        {/* Letterbox */}
        <div style={{ position: "absolute", top: 0, left: 0, right: 0, height: 140, backgroundColor: "#000" }} />
        <div style={{ position: "absolute", bottom: 0, left: 0, right: 0, height: 140, backgroundColor: "#000" }} />
        {/* Vignette */}
        <AbsoluteFill style={{ background: "radial-gradient(ellipse at center, transparent 50%, rgba(0,0,0,0.6) 100%)" }} />
        <SubtitleRenderer
          text={text}
          style={subtitleStyle as SubtitleStyle}
          fontSize={subtitleFontSize || 58}
          color={subtitleColor}
          position={subtitlePosition}
          strokeWidth={12}
        />
      </CameraMove>
    </AbsoluteFill>
  );
};
