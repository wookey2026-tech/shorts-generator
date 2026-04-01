import React from "react";
import { AbsoluteFill, interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { CameraMove, detectCameraPreset } from "../camera/CameraMove";
import { SubtitleRenderer } from "../subtitles/SubtitleRenderer";
import type { SubtitleStyle } from "../types";

export const SlideMagazine: React.FC<{
  imageUrl: string;
  videoUrl?: string;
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
  subtitlePixelX?: number | null;
  subtitleEditMode?: boolean;
  onSubtitleMove?: (x: number, y: number) => void;
  onSubtitleResize?: (fontSize: number) => void;
}> = ({ imageUrl, videoUrl, text, subtitleStyle, prompt, subtitleFontSize, subtitleColor, subtitlePosition, slideIndex, subtitleDelay, subtitleRotation, subtitlePixelY, subtitlePixelX, subtitleEditMode, onSubtitleMove, onSubtitleResize }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const enterSpring = spring({ frame: frame - 3, fps, config: { damping: 200 }, durationInFrames: 12 });
  const contentOpacity = interpolate(enterSpring, [0, 1], [0, 1]);

  // Barcode stripes (decorative CSS)
  const barcodeStripes = Array.from({ length: 20 }).map((_, i) => ({
    width: i % 3 === 0 ? 4 : i % 2 === 0 ? 2 : 3,
    marginRight: i % 4 === 0 ? 3 : 1,
  }));

  return (
    <AbsoluteFill style={{ backgroundColor: "#111", overflow: "hidden" }}>
      {/* Fullscreen image with camera movement */}
      <CameraMove imageUrl={imageUrl} videoUrl={videoUrl} preset={detectCameraPreset(prompt || '')} />

      {/* Top masthead area */}
      <div style={{
        position: "absolute", top: 0, left: 0, right: 0, zIndex: 2,
        padding: "40px 40px 20px",
        background: "linear-gradient(180deg, rgba(0,0,0,0.5) 0%, transparent 100%)",
        opacity: contentOpacity,
      }}>
        {/* Thin top rule */}
        <div style={{ height: 2, backgroundColor: "#fff", marginBottom: 12, opacity: 0.6 }} />
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "baseline" }}>
          <div style={{
            fontSize: 36, fontWeight: 900, fontFamily: "'Inter', sans-serif",
            color: "#fff", letterSpacing: 8, textTransform: "uppercase" as const,
          }}>
            SHORTS
          </div>
          <div style={{
            fontSize: 14, fontFamily: "'Inter', sans-serif",
            color: "rgba(255,255,255,0.6)", letterSpacing: 3,
          }}>
            ISSUE 01 &bull; 2026
          </div>
        </div>
        {/* Thin bottom rule */}
        <div style={{ height: 1, backgroundColor: "rgba(255,255,255,0.3)", marginTop: 12 }} />
      </div>

      {/* Bottom content area */}
      <div style={{
        position: "absolute", bottom: 0, left: 0, right: 0, zIndex: 2,
        padding: "0 40px 50px",
        background: "linear-gradient(transparent 0%, rgba(0,0,0,0.6) 100%)",
      }}>
        {/* Cover line - small text above headline */}
        <div style={{
          fontSize: 16, fontFamily: "'Inter', sans-serif",
          color: "#e74c3c", fontWeight: 700, letterSpacing: 4,
          textTransform: "uppercase" as const,
          marginBottom: 12, opacity: contentOpacity,
        }}>
          EXCLUSIVE
        </div>

        {/* Main headline - now handled by SubtitleRenderer */}

        {/* Sub-line */}
        <div style={{
          fontSize: 18, fontFamily: "'Inter', sans-serif",
          color: "rgba(255,255,255,0.7)", marginTop: 16,
          letterSpacing: 1, opacity: contentOpacity,
        }}>
          The story behind the scene
        </div>

        {/* Bottom bar with barcode */}
        <div style={{
          display: "flex", justifyContent: "space-between", alignItems: "flex-end",
          marginTop: 30, opacity: contentOpacity,
        }}>
          <div style={{ fontSize: 12, fontFamily: "monospace", color: "rgba(255,255,255,0.4)" }}>
            KRW 9,900
          </div>
          {/* Barcode */}
          <div style={{ display: "flex", alignItems: "flex-end", height: 30 }}>
            {barcodeStripes.map((s, i) => (
              <div key={i} style={{
                width: s.width, height: 20 + (i % 5) * 2,
                backgroundColor: "rgba(255,255,255,0.5)",
                marginRight: s.marginRight,
              }} />
            ))}
          </div>
        </div>
      </div>

      <SubtitleRenderer
        text={text}
        style={subtitleStyle as SubtitleStyle}
        fontSize={subtitleFontSize ?? 66}
        color={subtitleColor ?? "#fff"}
        position={subtitlePosition ?? "bottom"}
        fontFamily="'Pretendard Variable', 'Pretendard', sans-serif"
        strokeWidth={16}
        slideIndex={slideIndex}
        delaySec={subtitleDelay}
        rotation={subtitleRotation}
        pixelY={subtitlePixelY}
        pixelX={subtitlePixelX}
        editMode={subtitleEditMode}
        onMove={onSubtitleMove}
        onResize={onSubtitleResize}
      />
    </AbsoluteFill>
  );
};
