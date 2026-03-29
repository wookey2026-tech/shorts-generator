import React from "react";
import { AbsoluteFill, Img, interpolate, useCurrentFrame, useVideoConfig } from "remotion";

export const SlideMinimalWhite: React.FC<{
  imageUrl: string;
  text: string;
  subtitleStyle: string;
  subtitleFontSize?: number;
  subtitleColor?: string;
  subtitlePosition?: "bottom" | "center" | "top";
  slideIndex?: number;
  subtitleDelay?: number;
  subtitleRotation?: number;
  subtitlePixelY?: number | null;
}> = ({ imageUrl, text }) => {
  const frame = useCurrentFrame();
  const { durationInFrames, width } = useVideoConfig();

  const fadeIn = interpolate(frame, [0, 15], [0, 1], { extrapolateRight: "clamp" });
  const progress = interpolate(frame, [0, durationInFrames], [0, 0.7], { extrapolateRight: "clamp" });

  // Album art - full width
  const artWidth = width;
  const artHeight = width;
  const artTop = 180;

  return (
    <AbsoluteFill style={{ backgroundColor: "#121212", overflow: "hidden" }}>
      {/* Blurred background */}
      {imageUrl && (
        <Img src={imageUrl} style={{
          position: "absolute", inset: -20, width: "110%", height: "110%",
          objectFit: "cover", filter: "blur(30px) brightness(0.25)", transform: "scale(1.1)",
        }} />
      )}

      {/* Top bar: "Now Playing" */}
      <div style={{
        position: "absolute", top: 60, left: 0, right: 0,
        textAlign: "center" as const, opacity: fadeIn,
      }}>
        <div style={{ fontSize: 18, color: "rgba(255,255,255,0.5)", fontFamily: "'Pretendard', sans-serif", letterSpacing: 2 }}>
          NOW PLAYING
        </div>
        <div style={{ fontSize: 14, color: "rgba(255,255,255,0.3)", marginTop: 4 }}>▼</div>
      </div>

      {/* Album art - big, centered */}
      <div style={{
        position: "absolute", top: artTop,
        left: (width - artWidth) / 2,
        width: artWidth, height: artHeight,
        borderRadius: 0, overflow: "hidden",
        boxShadow: "0 30px 80px rgba(0,0,0,0.5)",
        opacity: fadeIn,
      }}>
        {imageUrl ? (
          <Img src={imageUrl} style={{ width: "100%", height: "100%", objectFit: "cover" }} />
        ) : (
          <div style={{ width: "100%", height: "100%", background: "linear-gradient(135deg, #667eea, #764ba2)", display: "flex", alignItems: "center", justifyContent: "center" }}>
            <span style={{ fontSize: 160, color: "rgba(255,255,255,0.2)" }}>♪</span>
          </div>
        )}
      </div>

      {/* Song info */}
      <div style={{
        position: "absolute", top: artTop + artHeight + 40,
        left: 60, right: 60, opacity: fadeIn,
      }}>
        {/* Title */}
        <div style={{
          fontSize: 52, fontWeight: 800, color: "#fff",
          fontFamily: "'Pretendard Variable', 'Pretendard', sans-serif",
          textAlign: "center" as const, lineHeight: 1.3,
          wordBreak: "keep-all" as const,
        }}>
          {text}
        </div>
        {/* Artist */}
        <div style={{
          fontSize: 28, color: "rgba(255,255,255,0.5)",
          fontFamily: "'Pretendard', sans-serif",
          textAlign: "center" as const, marginTop: 12,
        }}>
          Shorts Generator
        </div>
      </div>

      {/* Progress bar */}
      <div style={{
        position: "absolute", bottom: 280, left: 60, right: 60,
        opacity: fadeIn,
      }}>
        <div style={{ width: "100%", height: 4, backgroundColor: "rgba(255,255,255,0.15)", borderRadius: 2 }}>
          <div style={{ width: `${progress * 100}%`, height: "100%", backgroundColor: "#fff", borderRadius: 2 }} />
        </div>
        <div style={{ display: "flex", justifyContent: "space-between", marginTop: 8 }}>
          <span style={{ fontSize: 16, color: "rgba(255,255,255,0.4)", fontFamily: "'Pretendard', sans-serif" }}>
            {Math.floor(progress * 3)}:{String(Math.floor((progress * 180) % 60)).padStart(2, "0")}
          </span>
          <span style={{ fontSize: 16, color: "rgba(255,255,255,0.4)", fontFamily: "'Pretendard', sans-serif" }}>3:00</span>
        </div>
      </div>

      {/* Player controls */}
      <div style={{
        position: "absolute", bottom: 160, left: 0, right: 0,
        display: "flex", justifyContent: "center", alignItems: "center", gap: 60,
        opacity: fadeIn,
      }}>
        <span style={{ fontSize: 36, color: "rgba(255,255,255,0.6)" }}>⟨⟨</span>
        {/* Play button - big circle */}
        <div style={{
          width: 80, height: 80, borderRadius: 40,
          backgroundColor: "#fff",
          display: "flex", alignItems: "center", justifyContent: "center",
        }}>
          <span style={{ fontSize: 36, color: "#000", marginLeft: 4 }}>▶</span>
        </div>
        <span style={{ fontSize: 36, color: "rgba(255,255,255,0.6)" }}>⟩⟩</span>
      </div>
    </AbsoluteFill>
  );
};
