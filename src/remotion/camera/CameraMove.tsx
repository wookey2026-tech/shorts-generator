import React from "react";
import { AbsoluteFill, Img, Video, staticFile, interpolate, useCurrentFrame, useVideoConfig } from "remotion";
import type { CameraPreset } from "../../lib/camera-detect";
export type { CameraPreset } from "../../lib/camera-detect";
export { detectCameraPreset, CAMERA_PRESETS } from "../../lib/camera-detect";

type Props = {
  imageUrl: string;
  videoUrl?: string;
  preset: CameraPreset;
  children?: React.ReactNode;
};

export const CameraMove: React.FC<Props> = ({ imageUrl, videoUrl, preset, children }) => {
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
      case "slow-zoom-in":
        return {
          transform: `scale(${interpolate(t, [0, 1], [1, 1.08])})`,
          transformOrigin: "center center",
        };
      case "slow-zoom-out":
        return {
          transform: `scale(${interpolate(t, [0, 1], [1.08, 1])})`,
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
      case "drift-left":
        return {
          transform: `translateX(${interpolate(t, [0, 1], [15, -15])}px) scale(1.05)`,
          transformOrigin: "center center",
        };
      case "drift-right":
        return {
          transform: `translateX(${interpolate(t, [0, 1], [-15, 15])}px) scale(1.05)`,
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
      case "bounce": {
        const bounceT = Math.sin(t * Math.PI * 3) * (1 - t);
        return {
          transform: `translateY(${bounceT * -20}px) scale(${1.05 + bounceT * 0.03})`,
          transformOrigin: "center center",
        };
      }
      case "shake": {
        const shakeX = Math.sin(frame * 0.8) * interpolate(t, [0, 0.5, 1], [0, 4, 0]);
        const shakeY = Math.cos(frame * 0.6) * interpolate(t, [0, 0.5, 1], [0, 3, 0]);
        return {
          transform: `translate(${shakeX}px, ${shakeY}px) scale(1.05)`,
          transformOrigin: "center center",
        };
      }
      case "flash-zoom": {
        const flash = interpolate(t, [0, 0.15, 0.3, 1], [1, 1.25, 1.05, 1.1]);
        return {
          transform: `scale(${flash})`,
          transformOrigin: "center center",
        };
      }
      case "dolly-in":
        return {
          transform: `scale(${interpolate(t, [0, 1], [1.15, 1])}) translateY(${interpolate(t, [0, 1], [20, 0])}px)`,
          transformOrigin: "center center",
        };
      case "breathe": {
        const breatheScale = 1 + Math.sin(t * Math.PI * 4) * 0.03;
        return {
          transform: `scale(${breatheScale})`,
          transformOrigin: "center center",
        };
      }
      case "sway": {
        const swayX = Math.sin(t * Math.PI * 3) * 12;
        return {
          transform: `translateX(${swayX}px) scale(1.05)`,
          transformOrigin: "center center",
        };
      }
      case "none":
      default:
        return {};
    }
  };

  const showLetterbox = preset === "cinematic";

  return (
    <AbsoluteFill style={{ overflow: "hidden" }}>
      {videoUrl ? (
        <Video
          src={videoUrl.startsWith('blob:') || videoUrl.startsWith('http') ? videoUrl : staticFile(videoUrl)}
          style={{
            width: "100%",
            height: "100%",
            objectFit: "cover",
            ...getTransform(),
          }}
        />
      ) : imageUrl ? (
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
