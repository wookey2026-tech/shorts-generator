import React from "react";
import { AbsoluteFill, Img, interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";

export const SlideFilmstrip: React.FC<{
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
  const frame = useCurrentFrame();
  const { fps, durationInFrames } = useVideoConfig();

  // Film strip dimensions (1080x1920 assumed)
  const stripWidth = 90; // width of each sprocket strip on left/right
  const sprocketHoleSize = 40;
  const sprocketSpacing = 80;
  const sprocketCount = 20;

  // Subtle vertical film scroll for sprocket holes
  const scrollOffset = (frame * 0.8) % sprocketSpacing;

  // Image area
  const imageTop = 120;
  const imageBottom = 500; // space for text below
  const borderWidth = 16;

  // Slow zoom on image
  const imgScale = interpolate(frame, [0, durationInFrames], [1, 1.05], { extrapolateRight: "clamp" });

  // Text fade in
  const textSpring = spring({ frame: frame - 8, fps, config: { damping: 100, stiffness: 80 }, durationInFrames: 15 });
  const textOpacity = interpolate(textSpring, [0, 1], [0, 1]);
  const textY = interpolate(textSpring, [0, 1], [20, 0]);

  // Date stamp flicker (film-like)
  const dateOpacity = frame < 6 ? 0 : interpolate(frame, [6, 15], [0, 0.85], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });

  // Film grain flicker
  const grainOpacity = 0.03 + (frame % 3 === 0 ? 0.015 : 0);

  return (
    <AbsoluteFill style={{ backgroundColor: "#2F2520", overflow: "hidden" }}>
      {/* Left sprocket strip */}
      <div style={{ position: "absolute", top: 0, bottom: 0, left: 0, width: stripWidth, backgroundColor: "#1a1510", zIndex: 2 }}>
        {Array.from({ length: sprocketCount }).map((_, i) => (
          <div key={`l-${i}`} style={{
            position: "absolute",
            top: i * sprocketSpacing + 20 - scrollOffset,
            left: (stripWidth - sprocketHoleSize) / 2,
            width: sprocketHoleSize,
            height: sprocketHoleSize,
            borderRadius: "50%",
            backgroundColor: "#2F2520",
            boxShadow: "inset 0 2px 4px rgba(0,0,0,0.8)",
          }} />
        ))}
      </div>

      {/* Right sprocket strip */}
      <div style={{ position: "absolute", top: 0, bottom: 0, right: 0, width: stripWidth, backgroundColor: "#1a1510", zIndex: 2 }}>
        {Array.from({ length: sprocketCount }).map((_, i) => (
          <div key={`r-${i}`} style={{
            position: "absolute",
            top: i * sprocketSpacing + 20 - scrollOffset,
            right: (stripWidth - sprocketHoleSize) / 2,
            width: sprocketHoleSize,
            height: sprocketHoleSize,
            borderRadius: "50%",
            backgroundColor: "#2F2520",
            boxShadow: "inset 0 2px 4px rgba(0,0,0,0.8)",
          }} />
        ))}
      </div>

      {/* Main frame area between sprocket strips */}
      <div style={{
        position: "absolute",
        top: imageTop,
        left: stripWidth,
        right: stripWidth,
        bottom: imageBottom,
        backgroundColor: "#FDF3D0",
        padding: borderWidth,
        zIndex: 1,
      }}>
        {/* Image inside creamy border */}
        <div style={{
          width: "100%",
          height: "100%",
          overflow: "hidden",
          backgroundColor: "#1a1510",
        }}>
          {imageUrl ? (
            <Img src={imageUrl} style={{
              width: "100%",
              height: "100%",
              objectFit: "cover",
              transform: `scale(${imgScale})`,
            }} />
          ) : (
            <div style={{
              width: "100%",
              height: "100%",
              background: "linear-gradient(135deg, #667eea 0%, #764ba2 100%)",
            }} />
          )}
        </div>
      </div>

      {/* Text area below the image frame - NOT overlaying image */}
      <div style={{
        position: "absolute",
        bottom: 160,
        left: stripWidth + 40,
        right: stripWidth + 40,
        zIndex: 3,
        opacity: textOpacity,
        transform: `translateY(${textY}px)`,
      }}>
        <div style={{
          fontSize: 56,
          fontWeight: 900,
          fontFamily: "'Black Han Sans', sans-serif",
          color: "#FDF3D0",
          textAlign: "center" as const,
          lineHeight: 1.3,
          wordBreak: "keep-all" as const,
          textShadow: "0 2px 12px rgba(0,0,0,0.8)",
        }}>
          {text}
        </div>
      </div>

      {/* Orange date stamp - bottom right, monospace */}
      <div style={{
        position: "absolute",
        bottom: 80,
        right: stripWidth + 40,
        zIndex: 3,
        opacity: dateOpacity,
      }}>
        <div style={{
          fontSize: 28,
          fontFamily: "'Courier New', 'Courier', monospace",
          fontWeight: 700,
          color: "#FF8C00",
          textShadow: "0 1px 6px rgba(0,0,0,0.6)",
          letterSpacing: 2,
        }}>
          {`'${String(new Date().getFullYear()).slice(-2)}.${String(new Date().getMonth() + 1).padStart(2, "0")}.${String(new Date().getDate()).padStart(2, "0")}`}
        </div>
      </div>

      {/* Film grain overlay */}
      <AbsoluteFill style={{
        background: "repeating-linear-gradient(0deg, transparent, transparent 1px, rgba(255,255,255,0.02) 1px, rgba(255,255,255,0.02) 2px)",
        opacity: grainOpacity,
        zIndex: 4,
        pointerEvents: "none",
      }} />

      {/* Subtle vignette */}
      <AbsoluteFill style={{
        background: "radial-gradient(ellipse at center, transparent 50%, rgba(0,0,0,0.4) 100%)",
        zIndex: 4,
        pointerEvents: "none",
      }} />
    </AbsoluteFill>
  );
};
