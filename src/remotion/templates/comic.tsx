import React from "react";
import { AbsoluteFill, interpolate, useCurrentFrame, useVideoConfig } from "remotion";
import { CameraMove, detectCameraPreset } from '../camera/CameraMove';

export const SlideComic: React.FC<{
  imageUrl: string;
  videoUrl?: string;
  text: string;
  subtitleStyle: string;
  subtitleFontSize?: number;
  subtitleColor?: string;
  subtitlePosition?: "bottom" | "center" | "top";
  slideIndex?: number;
  subtitleDelay?: number;
  subtitleRotation?: number;
  subtitlePixelY?: number | null;
  subtitlePixelX?: number | null;
  subtitleEditMode?: boolean;
  onSubtitleMove?: (x: number, y: number) => void;
  onSubtitleResize?: (fontSize: number) => void;
  prompt?: string;
}> = ({ imageUrl, videoUrl, text, prompt, subtitleEditMode, onSubtitleMove, onSubtitleResize }) => {
  const frame = useCurrentFrame();
  const { durationInFrames } = useVideoConfig();

  const textOpacity = interpolate(frame, [4, 14], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const discRotation = interpolate(frame, [0, durationInFrames], [0, 720]);

  return (
    <AbsoluteFill style={{ backgroundColor: "#000", overflow: "hidden" }}>
      {/* Fullscreen image */}
      <CameraMove imageUrl={imageUrl} videoUrl={videoUrl} preset={detectCameraPreset(prompt || '')} />

      {/* Right side icon bar - BIGGER */}
      <div style={{
        position: "absolute", right: 20, bottom: 300,
        display: "flex", flexDirection: "column", alignItems: "center", gap: 28,
      }}>
        {/* Profile */}
        <div style={{
          width: 80, height: 80, borderRadius: "50%",
          border: "3px solid #fff", backgroundColor: "#555",
          overflow: "hidden", display: "flex", alignItems: "center", justifyContent: "center",
        }}>
          <span style={{ fontSize: 44 }}>👤</span>
        </div>
        {/* Like */}
        <div style={{ textAlign: "center" }}>
          <div style={{ fontSize: 52, textShadow: "0 2px 8px rgba(0,0,0,0.7)" }}>♡</div>
          <div style={{ fontSize: 22, color: "#fff", fontWeight: 700, textShadow: "0 1px 4px rgba(0,0,0,0.7)" }}>3.2만</div>
        </div>
        {/* Comment */}
        <div style={{ textAlign: "center" }}>
          <div style={{ fontSize: 48, textShadow: "0 2px 8px rgba(0,0,0,0.7)" }}>💬</div>
          <div style={{ fontSize: 22, color: "#fff", fontWeight: 700, textShadow: "0 1px 4px rgba(0,0,0,0.7)" }}>1,842</div>
        </div>
        {/* Share */}
        <div style={{ textAlign: "center" }}>
          <div style={{ fontSize: 48, textShadow: "0 2px 8px rgba(0,0,0,0.7)" }}>↗</div>
          <div style={{ fontSize: 22, color: "#fff", fontWeight: 700, textShadow: "0 1px 4px rgba(0,0,0,0.7)" }}>공유</div>
        </div>
      </div>

      {/* CENTER: main subtitle text - BIG, CENTER ALIGNED */}
      <div style={{
        position: "absolute", top: "50%", left: 60, right: 60,
        transform: "translateY(-50%)",
        opacity: textOpacity,
      }}>
        <div style={{
          fontSize: 72, color: "#fff", fontWeight: 900,
          fontFamily: "'Pretendard Variable', 'Pretendard', sans-serif",
          textAlign: "center" as const,
          textShadow: "0 3px 16px rgba(0,0,0,0.9)",
          lineHeight: 1.3, wordBreak: "keep-all" as const,
        }}>
          {text}
        </div>
      </div>

      {/* Bottom: username + music */}
      <div style={{
        position: "absolute", bottom: 100, left: 30, right: 120,
        opacity: textOpacity,
      }}>
        <div style={{
          fontSize: 28, color: "#fff", fontWeight: 700,
          fontFamily: "'Pretendard', sans-serif",
          textShadow: "0 1px 6px rgba(0,0,0,0.7)", marginBottom: 10,
        }}>
          @shorts_creator
        </div>
        <div style={{
          fontSize: 22, color: "rgba(255,255,255,0.8)",
          fontFamily: "'Pretendard', sans-serif",
          textShadow: "0 1px 4px rgba(0,0,0,0.5)",
        }}>
          ♪ 트렌딩 뮤직 - 아티스트
        </div>
      </div>

      {/* Bottom right: rotating disc - BIGGER */}
      <div style={{
        position: "absolute", bottom: 100, right: 24,
        width: 64, height: 64, borderRadius: "50%",
        background: "radial-gradient(circle, #444 30%, #111 70%)",
        border: "3px solid #555",
        transform: `rotate(${discRotation}deg)`,
        display: "flex", alignItems: "center", justifyContent: "center",
      }}>
        <div style={{ width: 18, height: 18, borderRadius: "50%", backgroundColor: "#fff" }} />
      </div>
    </AbsoluteFill>
  );
};
