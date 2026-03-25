import React from "react";
import { AbsoluteFill, Img, interpolate, useCurrentFrame, useVideoConfig } from "remotion";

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
}> = ({ imageUrl, text, slideIndex = 0 }) => {
  const frame = useCurrentFrame();
  const { durationInFrames } = useVideoConfig();

  const stripWidth = 110;
  const sprocketW = 26;
  const sprocketH = 18;
  const sprocketSpacing = 48;
  const sprocketCount = 45;

  // Sprockets scroll top→bottom, 3x faster than before
  const scrollOffset = (frame * 3.5) % sprocketSpacing;

  // Subtle zoom on fullscreen image
  const imgScale = interpolate(frame, [0, durationInFrames], [1, 1.06], {
    extrapolateRight: "clamp",
  });

  // Text fade-in
  const textOpacity = interpolate(frame, [8, 22], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  // Film grain - finer
  const grainOpacity = 0.01 + (frame % 3 === 0 ? 0.006 : 0);

  // Countdown leader
  const countdownNum = Math.max(2, 8 - (slideIndex % 7));
  const countdownFade = interpolate(frame, [0, 15], [0, 0.7], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const sweepAngle = interpolate(frame, [0, durationInFrames], [0, -360], {
    extrapolateRight: "clamp",
  });

  // Sprocket positions - scrolling downward
  const sprockets = Array.from({ length: sprocketCount }).map((_, i) => ({
    top: i * sprocketSpacing + scrollOffset - sprocketSpacing,
  }));

  return (
    <AbsoluteFill style={{ backgroundColor: "#0a0a0a", overflow: "hidden" }}>
      {/* Fullscreen image */}
      {imageUrl ? (
        <Img
          src={imageUrl}
          style={{
            width: "100%",
            height: "100%",
            objectFit: "cover",
            transform: `scale(${imgScale})`,
          }}
        />
      ) : (
        <AbsoluteFill
          style={{ background: "linear-gradient(135deg, #1a1a1a 0%, #0a0a0a 100%)" }}
        />
      )}

      {/* White frame lines — top & bottom */}
      <div
        style={{
          display: "none",
        }}
      />

      {/* Left sprocket strip */}
      <div
        style={{
          position: "absolute",
          top: 0,
          bottom: 0,
          left: 0,
          width: stripWidth,
          backgroundColor: "rgba(0,0,0,0.85)",
          zIndex: 2,
        }}
      >
        {sprockets.map((s, i) => (
          <div
            key={`l-${i}`}
            style={{
              position: "absolute",
              top: s.top,
              left: (stripWidth - sprocketW) / 2,
              width: sprocketW,
              height: sprocketH,
              borderRadius: 3,
              backgroundColor: "rgba(15,15,15,0.9)",
              border: "1.5px solid rgba(70,65,50,0.5)",
            }}
          />
        ))}
      </div>

      {/* Right sprocket strip */}
      <div
        style={{
          position: "absolute",
          top: 0,
          bottom: 0,
          right: 0,
          width: stripWidth,
          backgroundColor: "rgba(0,0,0,0.85)",
          zIndex: 2,
        }}
      >
        {sprockets.map((s, i) => (
          <div
            key={`r-${i}`}
            style={{
              position: "absolute",
              top: s.top,
              right: (stripWidth - sprocketW) / 2,
              width: sprocketW,
              height: sprocketH,
              borderRadius: 3,
              backgroundColor: "rgba(15,15,15,0.9)",
              border: "1.5px solid rgba(70,65,50,0.5)",
            }}
          />
        ))}
      </div>

      {/* Film countdown — circle + crosshair + sweep + number */}
      <div
        style={{
          position: "absolute",
          top: 28,
          left: "50%",
          transform: "translateX(-50%)",
          zIndex: 5,
          opacity: countdownFade,
        }}
      >
        <svg width="76" height="76" viewBox="0 0 76 76">
          <circle
            cx="38"
            cy="38"
            r="35"
            fill="none"
            stroke="rgba(255,255,255,0.65)"
            strokeWidth="2"
          />
          <line x1="38" y1="3" x2="38" y2="73" stroke="rgba(255,255,255,0.4)" strokeWidth="1" />
          <line x1="3" y1="38" x2="73" y2="38" stroke="rgba(255,255,255,0.4)" strokeWidth="1" />
          <line
            x1="38"
            y1="38"
            x2="38"
            y2="5"
            stroke="rgba(255,255,255,0.5)"
            strokeWidth="1.5"
            transform={`rotate(${sweepAngle} 38 38)`}
          />
          <text
            x="38"
            y="38"
            textAnchor="middle"
            dominantBaseline="central"
            fill="rgba(255,255,255,0.8)"
            fontSize="28"
            fontWeight="700"
            fontFamily="monospace"
          >
            {countdownNum}
          </text>
        </svg>
      </div>

      {/* Subtitle — bottom, strong textShadow */}
      <div
        style={{
          position: "absolute",
          bottom: 100,
          left: stripWidth + 20,
          right: stripWidth + 20,
          zIndex: 5,
          opacity: textOpacity,
        }}
      >
        <div
          style={{
            fontSize: 60,
            fontWeight: 900,
            fontFamily: "'Black Han Sans', sans-serif",
            color: "#fff",
            textAlign: "center" as const,
            lineHeight: 1.3,
            wordBreak: "keep-all" as const,
            textShadow:
              "0 2px 8px rgba(0,0,0,0.95), 0 4px 20px rgba(0,0,0,0.8), 0 0 40px rgba(0,0,0,0.5)",
          }}
        >
          {text}
        </div>
      </div>

      {/* Film grain — finer cross-hatch */}
      <AbsoluteFill
        style={{
          background:
            "repeating-linear-gradient(0deg, transparent, transparent 1px, rgba(255,255,255,0.012) 1px, rgba(255,255,255,0.012) 2px), repeating-linear-gradient(90deg, transparent, transparent 2px, rgba(255,255,255,0.008) 2px, rgba(255,255,255,0.008) 3px)",
          opacity: grainOpacity,
          zIndex: 6,
          pointerEvents: "none",
        }}
      />
    </AbsoluteFill>
  );
};
