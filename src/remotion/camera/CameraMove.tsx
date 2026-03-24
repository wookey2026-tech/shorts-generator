import React from "react";
import { AbsoluteFill, Img, interpolate, useCurrentFrame, useVideoConfig } from "remotion";
import type { CameraPreset } from "@/lib/camera-detect";
export type { CameraPreset } from "@/lib/camera-detect";
export { detectCameraPreset } from "@/lib/camera-detect";

type Props = {
  imageUrl: string;
  preset: CameraPreset;
  children?: React.ReactNode;
};

export const CameraMove: React.FC<Props> = ({ imageUrl, preset, children }) => {
  const frame = useCurrentFrame();
  const { durationInFrames } = useVideoConfig();
  const t = frame / durationInFrames; // 0→1 normalized time

  const getTransform = (): React.CSSProperties => {
    switch (preset) {
      case "ken-burns":
        return {
          transform: `scale(${interpolate(t, [0, 1], [1, 1.12])})`,
          transformOrigin: "center center",
        };
      case "zoom-in":
        return {
          transform: `scale(${interpolate(t, [0, 1], [1, 1.3])})`,
          transformOrigin: "center center",
        };
      case "zoom-out":
        return {
          transform: `scale(${interpolate(t, [0, 1], [1.3, 1])})`,
          transformOrigin: "center center",
        };
      case "pan-left":
        return {
          transform: `translateX(${interpolate(t, [0, 1], [50, -50])}px) scale(1.1)`,
          transformOrigin: "center center",
        };
      case "pan-right":
        return {
          transform: `translateX(${interpolate(t, [0, 1], [-50, 50])}px) scale(1.1)`,
          transformOrigin: "center center",
        };
      case "tilt-up":
        return {
          transform: `translateY(${interpolate(t, [0, 1], [40, -40])}px) scale(1.1)`,
          transformOrigin: "center center",
        };
      case "tilt-down":
        return {
          transform: `translateY(${interpolate(t, [0, 1], [-40, 40])}px) scale(1.1)`,
          transformOrigin: "center center",
        };
      case "cinematic":
        return {
          transform: `translateX(${interpolate(t, [0, 1], [20, -20])}px) scale(1.05)`,
          transformOrigin: "center center",
        };
      case "parallax":
        return {
          transform: `translateX(${interpolate(t, [0, 1], [30, -30])}px) scale(1.15)`,
          transformOrigin: "center center",
        };
      case "rotate":
        return {
          transform: `rotate(${interpolate(t, [0, 1], [-1, 1])}deg) scale(1.1)`,
          transformOrigin: "center center",
        };
      case "none":
      default:
        return {};
    }
  };

  const showLetterbox = preset === "cinematic";

  return (
    <AbsoluteFill style={{ overflow: "hidden" }}>
      {imageUrl ? (
        <Img
          src={imageUrl}
          style={{
            width: "100%",
            height: "100%",
            objectFit: "cover",
            ...getTransform(),
          }}
        />
      ) : (
        <AbsoluteFill style={{ background: "linear-gradient(135deg, #667eea 0%, #764ba2 100%)", ...getTransform() }} />
      )}

      {/* Cinematic letterbox bars */}
      {showLetterbox && (
        <>
          <div style={{ position: "absolute", top: 0, left: 0, right: 0, height: 120, backgroundColor: "#000" }} />
          <div style={{ position: "absolute", bottom: 0, left: 0, right: 0, height: 120, backgroundColor: "#000" }} />
        </>
      )}

      {children}
    </AbsoluteFill>
  );
};
