import React from "react";
import { AbsoluteFill, Img, interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";

export const SlideNewsFlash: React.FC<{ imageUrl: string; text: string }> = ({ imageUrl, text }) => {
  const frame = useCurrentFrame();
  const { fps, durationInFrames } = useVideoConfig();

  // Pan effect
  const panX = interpolate(frame, [0, durationInFrames], [0, -30], {
    extrapolateRight: "clamp",
  });

  // Banner slide-in
  const bannerSpring = spring({ frame: frame - 5, fps, config: { damping: 100, stiffness: 150 } });
  const bannerX = interpolate(bannerSpring, [0, 1], [-1100, 0]);

  // Text typing effect
  const charsVisible = Math.floor(
    interpolate(frame, [15, 15 + text.length * 1.5], [0, text.length], {
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
    })
  );

  // Breaking news flash
  const flashOpacity = interpolate(frame, [0, 5, 10, 15], [1, 0, 1, 0], {
    extrapolateRight: "clamp",
  });

  return (
    <AbsoluteFill style={{ backgroundColor: "#0a0a1a", overflow: "hidden" }}>
      {/* Image with pan */}
      {imageUrl ? (
        <Img
          src={imageUrl}
          style={{
            width: "110%",
            height: "100%",
            objectFit: "cover",
            transform: `translateX(${panX}px)`,
          }}
        />
      ) : (
        <AbsoluteFill
          style={{
            background: "linear-gradient(180deg, #1a1a3e 0%, #0a0a2e 100%)",
          }}
        />
      )}

      {/* Dark overlay */}
      <AbsoluteFill
        style={{
          background: "linear-gradient(transparent 30%, rgba(0,0,0,0.8) 70%)",
        }}
      />

      {/* Red "BREAKING" flash */}
      <AbsoluteFill
        style={{
          justifyContent: "flex-end",
          paddingBottom: 350,
          paddingLeft: 50,
        }}
      >
        <div
          style={{
            backgroundColor: "#e74c3c",
            color: "#fff",
            fontSize: 28,
            fontWeight: 900,
            fontFamily: "'Inter', sans-serif",
            padding: "8px 24px",
            display: "inline-block",
            width: "fit-content",
            letterSpacing: 4,
            opacity: frame > 15 ? 1 : flashOpacity,
          }}
        >
          BREAKING
        </div>
      </AbsoluteFill>

      {/* News banner */}
      <AbsoluteFill
        style={{
          justifyContent: "flex-end",
          paddingBottom: 150,
        }}
      >
        <div
          style={{
            transform: `translateX(${bannerX}px)`,
            backgroundColor: "rgba(10, 10, 30, 0.9)",
            borderLeft: "6px solid #e74c3c",
            padding: "30px 50px",
            marginRight: 30,
          }}
        >
          <div
            style={{
              color: "#fff",
              fontSize: 56,
              fontWeight: 800,
              fontFamily: "'Noto Sans KR', 'Inter', sans-serif",
              lineHeight: 1.3,
              wordBreak: "keep-all",
            }}
          >
            {text.slice(0, charsVisible)}
            {charsVisible < text.length && (
              <span style={{ opacity: frame % 10 < 5 ? 1 : 0 }}>|</span>
            )}
          </div>
        </div>
      </AbsoluteFill>

      {/* Bottom ticker bar */}
      <AbsoluteFill style={{ justifyContent: "flex-end" }}>
        <div
          style={{
            height: 60,
            backgroundColor: "#e74c3c",
            display: "flex",
            alignItems: "center",
            paddingLeft: 30,
          }}
        >
          <div
            style={{
              color: "#fff",
              fontSize: 24,
              fontWeight: 700,
              fontFamily: "'Inter', sans-serif",
              letterSpacing: 2,
              transform: `translateX(${interpolate(frame, [0, durationInFrames], [1100, -600], { extrapolateRight: "clamp" })}px)`,
              whiteSpace: "nowrap",
            }}
          >
            SHORTS GENERATOR &bull; AI POWERED &bull; BREAKING NEWS &bull; LIVE
          </div>
        </div>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};
