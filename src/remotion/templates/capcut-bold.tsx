import React from "react";
import { AbsoluteFill, Img, interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";

export const SlideCapcutBold: React.FC<{ imageUrl: string; text: string }> = ({ imageUrl, text }) => {
  const frame = useCurrentFrame();
  const { fps, durationInFrames } = useVideoConfig();

  // Ken Burns zoom
  const scale = interpolate(frame, [0, durationInFrames], [1, 1.12], {
    extrapolateRight: "clamp",
  });

  // Text spring pop-in
  const textProgress = spring({ frame: frame - 8, fps, config: { damping: 120, stiffness: 200 } });
  const textScale = interpolate(textProgress, [0, 1], [0.6, 1]);
  const textOpacity = interpolate(frame, [5, 18], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  // Text slide up
  const textY = interpolate(textProgress, [0, 1], [40, 0]);

  return (
    <AbsoluteFill style={{ backgroundColor: "#000", overflow: "hidden" }}>
      {/* Image with Ken Burns */}
      {imageUrl ? (
        <Img
          src={imageUrl}
          style={{
            width: "100%",
            height: "100%",
            objectFit: "cover",
            transform: `scale(${scale})`,
            transformOrigin: "center center",
          }}
        />
      ) : (
        <AbsoluteFill
          style={{
            background: "linear-gradient(135deg, #667eea 0%, #764ba2 100%)",
          }}
        />
      )}

      {/* Dark gradient overlay */}
      <AbsoluteFill
        style={{
          background: "linear-gradient(transparent 40%, rgba(0,0,0,0.85) 100%)",
        }}
      />

      {/* Bold CapCut-style text */}
      <AbsoluteFill
        style={{
          justifyContent: "flex-end",
          alignItems: "center",
          paddingBottom: 200,
          paddingLeft: 60,
          paddingRight: 60,
        }}
      >
        <div
          style={{
            color: "#fff",
            fontSize: 72,
            fontWeight: 900,
            fontFamily: "'Noto Sans KR', 'Inter', sans-serif",
            textAlign: "center",
            lineHeight: 1.25,
            opacity: textOpacity,
            transform: `translateY(${textY}px) scale(${textScale})`,
            textShadow: "0 4px 30px rgba(0,0,0,0.9), 0 2px 4px rgba(0,0,0,0.5)",
            WebkitTextStroke: "1px rgba(0,0,0,0.3)",
            maxWidth: "100%",
            wordBreak: "keep-all",
          }}
        >
          {text}
        </div>
      </AbsoluteFill>

      {/* Accent bar at bottom */}
      <AbsoluteFill style={{ justifyContent: "flex-end" }}>
        <div
          style={{
            height: 6,
            background: "linear-gradient(90deg, #ff6b6b, #feca57, #48dbfb, #ff9ff3)",
            opacity: interpolate(frame, [0, 15], [0, 1], { extrapolateRight: "clamp" }),
          }}
        />
      </AbsoluteFill>
    </AbsoluteFill>
  );
};
