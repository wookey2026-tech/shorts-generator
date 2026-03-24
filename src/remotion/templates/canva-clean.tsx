import React from "react";
import { AbsoluteFill, Img, interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";

export const SlideCanvaClean: React.FC<{ imageUrl: string; text: string }> = ({ imageUrl, text }) => {
  const frame = useCurrentFrame();
  const { fps, durationInFrames } = useVideoConfig();

  // Gentle zoom
  const scale = interpolate(frame, [0, durationInFrames], [1, 1.06], {
    extrapolateRight: "clamp",
  });

  // Smooth fade-in for text
  const textOpacity = interpolate(frame, [10, 30], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  // Slide up with spring
  const springVal = spring({ frame: frame - 10, fps, config: { damping: 200, stiffness: 80 } });
  const textY = interpolate(springVal, [0, 1], [20, 0]);

  // Subtle background bar animation
  const barWidth = interpolate(frame, [8, 35], [0, 100], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  return (
    <AbsoluteFill style={{ backgroundColor: "#fafafa", overflow: "hidden" }}>
      {/* Image */}
      {imageUrl ? (
        <Img
          src={imageUrl}
          style={{
            width: "100%",
            height: "70%",
            objectFit: "cover",
            transform: `scale(${scale})`,
            transformOrigin: "center center",
          }}
        />
      ) : (
        <div
          style={{
            width: "100%",
            height: "70%",
            background: "linear-gradient(135deg, #a8edea 0%, #fed6e3 100%)",
          }}
        />
      )}

      {/* Clean text area at bottom */}
      <AbsoluteFill
        style={{
          justifyContent: "flex-end",
          alignItems: "center",
        }}
      >
        <div
          style={{
            width: "100%",
            height: "35%",
            backgroundColor: "#fff",
            display: "flex",
            flexDirection: "column",
            justifyContent: "center",
            alignItems: "center",
            padding: "0 50px",
            position: "relative",
          }}
        >
          {/* Accent line */}
          <div
            style={{
              position: "absolute",
              top: 0,
              left: "50%",
              transform: "translateX(-50%)",
              width: `${barWidth}%`,
              maxWidth: 120,
              height: 4,
              backgroundColor: "#6366f1",
              borderRadius: 2,
            }}
          />

          <div
            style={{
              color: "#1a1a2e",
              fontSize: 58,
              fontWeight: 700,
              fontFamily: "'Noto Sans KR', 'Inter', sans-serif",
              textAlign: "center",
              lineHeight: 1.35,
              opacity: textOpacity,
              transform: `translateY(${textY}px)`,
              maxWidth: "100%",
              wordBreak: "keep-all",
            }}
          >
            {text}
          </div>
        </div>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};
