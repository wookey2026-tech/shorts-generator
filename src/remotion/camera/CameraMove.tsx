import React from "react";
import { AbsoluteFill, Img, interpolate, useCurrentFrame, useVideoConfig } from "remotion";

export type CameraPreset =
  | "ken-burns"    // 기본 줌인
  | "zoom-in"      // 강한 줌인 (클로즈업)
  | "zoom-out"     // 줌아웃 (와이드)
  | "pan-left"     // 왼쪽 팬
  | "pan-right"    // 오른쪽 팬
  | "tilt-up"      // 위로 틸트
  | "tilt-down"    // 아래로 틸트
  | "cinematic"    // 레터박스 + 슬로우 팬
  | "parallax"     // 패럴랙스 (전경/배경 분리)
  | "rotate"       // 미세 회전
  | "none";        // 정적

// 프롬프트에서 카메라 프리셋 자동 감지
export function detectCameraPreset(prompt: string): CameraPreset {
  const p = prompt.toLowerCase();
  if (p.includes("클로즈업") || p.includes("close-up") || p.includes("close up") || p.includes("확대")) return "zoom-in";
  if (p.includes("와이드") || p.includes("wide") || p.includes("전체")) return "zoom-out";
  if (p.includes("팬 왼") || p.includes("pan left") || p.includes("왼쪽")) return "pan-left";
  if (p.includes("팬 오") || p.includes("pan right") || p.includes("오른쪽")) return "pan-right";
  if (p.includes("틸트 업") || p.includes("tilt up") || p.includes("위로")) return "tilt-up";
  if (p.includes("틸트 다") || p.includes("tilt down") || p.includes("아래로")) return "tilt-down";
  if (p.includes("시네마틱") || p.includes("cinematic") || p.includes("영화")) return "cinematic";
  if (p.includes("패럴랙스") || p.includes("parallax")) return "parallax";
  if (p.includes("회전") || p.includes("rotate")) return "rotate";
  if (p.includes("정적") || p.includes("static") || p.includes("고정")) return "none";
  return "ken-burns"; // 기본값
}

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
