import React from "react";
import { AbsoluteFill, interpolate, useCurrentFrame, useVideoConfig } from "remotion";
import { CameraMove, detectCameraPreset } from '../camera/CameraMove';

export const SlideMinimalWhite: React.FC<{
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

  const fadeIn = interpolate(frame, [0, 15], [0, 1], { extrapolateRight: "clamp" });
  const progress = interpolate(frame, [0, durationInFrames], [0, 0.7], { extrapolateRight: "clamp" });

  return (
    <AbsoluteFill style={{ backgroundColor: "#000", overflow: "hidden" }}>
      {/* Image FULLSCREEN - the album art IS the background */}
      <CameraMove imageUrl={imageUrl} videoUrl={videoUrl} preset={detectCameraPreset(prompt || '')} />

      {/* Dark gradient overlay for UI readability */}
      <AbsoluteFill style={{ background: "linear-gradient(transparent 30%, rgba(0,0,0,0.7) 100%)" }} />

      {/* NOW PLAYING top */}
      <div style={{
        position: "absolute", top: 80, left: 0, right: 0,
        textAlign: "center" as const, opacity: fadeIn,
      }}>
        <div style={{ fontSize: 20, color: "rgba(255,255,255,0.6)", fontFamily: "'Pretendard', sans-serif", letterSpacing: 3 }}>
          NOW PLAYING
        </div>
      </div>

      {/* Song info - bottom area, over the image */}
      <div style={{
        position: "absolute", bottom: 260, left: 50, right: 50,
        opacity: fadeIn,
      }}>
        <div style={{
          fontSize: 56, fontWeight: 800, color: "#fff",
          fontFamily: "'Pretendard Variable', 'Pretendard', sans-serif",
          textAlign: "center" as const, lineHeight: 1.3,
          wordBreak: "keep-all" as const,
          textShadow: "0 2px 16px rgba(0,0,0,0.6)",
        }}>
          {text}
        </div>
        <div style={{
          fontSize: 26, color: "rgba(255,255,255,0.6)",
          fontFamily: "'Pretendard', sans-serif",
          textAlign: "center" as const, marginTop: 12,
        }}>
          Shorts Generator
        </div>
      </div>

      {/* Progress bar - over the image */}
      <div style={{
        position: "absolute", bottom: 200, left: 50, right: 50,
        opacity: fadeIn,
      }}>
        <div style={{ width: "100%", height: 4, backgroundColor: "rgba(255,255,255,0.2)", borderRadius: 2 }}>
          <div style={{ width: `${progress * 100}%`, height: "100%", backgroundColor: "#fff", borderRadius: 2 }} />
        </div>
        <div style={{ display: "flex", justifyContent: "space-between", marginTop: 8 }}>
          <span style={{ fontSize: 16, color: "rgba(255,255,255,0.5)", fontFamily: "'Pretendard', sans-serif" }}>
            {Math.floor(progress * 3)}:{String(Math.floor((progress * 180) % 60)).padStart(2, "0")}
          </span>
          <span style={{ fontSize: 16, color: "rgba(255,255,255,0.5)", fontFamily: "'Pretendard', sans-serif" }}>3:00</span>
        </div>
      </div>

      {/* Player controls - over the image */}
      <div style={{
        position: "absolute", bottom: 100, left: 0, right: 0,
        display: "flex", justifyContent: "center", alignItems: "center", gap: 60,
        opacity: fadeIn,
      }}>
        <span style={{ fontSize: 36, color: "rgba(255,255,255,0.7)", textShadow: "0 2px 8px rgba(0,0,0,0.5)" }}>⟨⟨</span>
        <div style={{
          width: 80, height: 80, borderRadius: 40,
          backgroundColor: "rgba(255,255,255,0.9)",
          display: "flex", alignItems: "center", justifyContent: "center",
          boxShadow: "0 4px 20px rgba(0,0,0,0.3)",
        }}>
          <span style={{ fontSize: 36, color: "#000", marginLeft: 4 }}>▶</span>
        </div>
        <span style={{ fontSize: 36, color: "rgba(255,255,255,0.7)", textShadow: "0 2px 8px rgba(0,0,0,0.5)" }}>⟩⟩</span>
      </div>
    </AbsoluteFill>
  );
};
