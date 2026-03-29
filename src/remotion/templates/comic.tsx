import React from "react";
import { AbsoluteFill, Img, interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";

export const SlideComic: React.FC<{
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
}> = ({
  imageUrl, text, subtitleFontSize,
}) => {
  const frame = useCurrentFrame();
  const { fps, durationInFrames } = useVideoConfig();

  // Slow Ken Burns zoom on image
  const bgScale = interpolate(frame, [0, durationInFrames], [1.0, 1.05], { extrapolateRight: "clamp" });

  // Dialogue box slides up from bottom
  const boxSpring = spring({ frame: frame - 2, fps, config: { damping: 14, stiffness: 200, mass: 0.7 } });
  const boxTranslateY = interpolate(boxSpring, [0, 1], [120, 0]);
  const boxOpacity = interpolate(frame, [2, 12], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });

  return (
    <AbsoluteFill style={{ backgroundColor: "#000", overflow: "hidden" }}>
      {/* Full-screen image */}
      {imageUrl ? (
        <Img src={imageUrl} style={{
          width: "100%", height: "100%", objectFit: "cover",
          transform: `scale(${bgScale})`,
        }} />
      ) : (
        <AbsoluteFill style={{ background: "linear-gradient(135deg, #1a1a2e 0%, #16213e 100%)" }} />
      )}

      {/* Webtoon dialogue box - bottom 20% */}
      <div style={{
        position: "absolute",
        bottom: 0,
        left: 0,
        right: 0,
        height: "20%",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        padding: "0 32px 24px",
        transform: `translateY(${boxTranslateY}px)`,
        opacity: boxOpacity,
      }}>
        <div style={{
          width: "100%",
          backgroundColor: "#fff",
          border: "4px solid #000",
          borderRadius: 12,
          padding: "24px 36px",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
        }}>
          <div style={{
            fontSize: subtitleFontSize ?? 46,
            fontFamily: "'Do Hyeon', sans-serif",
            color: "#000",
            textAlign: "center",
            lineHeight: 1.4,
            fontWeight: 700,
          }}>
            {text}
          </div>
        </div>
      </div>
    </AbsoluteFill>
  );
};
