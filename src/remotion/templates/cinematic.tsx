import React from "react";
import { AbsoluteFill } from "remotion";
import { SubtitleRenderer } from "../subtitles/SubtitleRenderer";
import { CameraMove, detectCameraPreset } from "../camera/CameraMove";
import type { SubtitleStyle } from "../types";

// 슬라이드별 레터박스 두께 변형
const LETTERBOX_HEIGHTS = [100, 80, 120, 90, 110];
// 슬라이드별 텍스트 정렬 좌/중/우 교대
const TEXT_ALIGNS: Array<"left" | "center" | "right"> = ["center", "left", "right"];

export const SlideCinematic: React.FC<{
  imageUrl: string;
  text: string;
  subtitleStyle: string;
  prompt?: string;
  subtitleFontSize?: number;
  subtitleColor?: string;
  subtitlePosition?: "bottom" | "center" | "top";
  slideIndex?: number;
  subtitleDelay?: number;
  subtitleRotation?: number;
  subtitlePixelY?: number | null;
}> = ({
  imageUrl, text, subtitleStyle, prompt, subtitleFontSize, subtitleColor, subtitlePosition,
  slideIndex = 0, subtitleDelay, subtitleRotation, subtitlePixelY,
}) => {
  const letterboxH = LETTERBOX_HEIGHTS[slideIndex % LETTERBOX_HEIGHTS.length];
  const textAlign = TEXT_ALIGNS[slideIndex % TEXT_ALIGNS.length];

  // 텍스트 정렬에 따른 좌우 패딩 조정
  const alignStyle: React.CSSProperties = textAlign === "left"
    ? { left: 80, right: 200 }
    : textAlign === "right"
      ? { left: 200, right: 80 }
      : { left: 60, right: 60 };

  return (
    <AbsoluteFill style={{ backgroundColor: "#000" }}>
      <CameraMove imageUrl={imageUrl} preset={detectCameraPreset(prompt || "")}>
        {/* Letterbox - 슬라이드별 두께 변형 */}
        <div style={{ position: "absolute", top: 0, left: 0, right: 0, height: letterboxH, backgroundColor: "#000" }} />
        <div style={{ position: "absolute", bottom: 0, left: 0, right: 0, height: letterboxH, backgroundColor: "#000" }} />
        {/* Vignette */}
        <AbsoluteFill style={{ background: "radial-gradient(ellipse at center, transparent 75%, rgba(0,0,0,0.2) 100%)" }} />
        <div style={{ position: "absolute", ...alignStyle, bottom: letterboxH + 20, top: letterboxH + 20 }}>
          <SubtitleRenderer
            text={text}
            style={subtitleStyle as SubtitleStyle}
            fontSize={72}
            color="#fff"
            position="bottom"
            fontFamily="'Black Han Sans', sans-serif"
            strokeWidth={16}
            slideIndex={slideIndex}
            delaySec={subtitleDelay}
            rotation={subtitleRotation}
            pixelY={subtitlePixelY}
          />
        </div>
      </CameraMove>
    </AbsoluteFill>
  );
};
