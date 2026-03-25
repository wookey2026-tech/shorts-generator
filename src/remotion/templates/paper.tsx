import React from "react";
import { AbsoluteFill, Img, interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";

export const SlidePaper: React.FC<{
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
  const { fps, durationInFrames } = useVideoConfig();

  // Subtle zoom on background image
  const imgScale = interpolate(frame, [0, durationInFrames], [1, 1.04], {
    extrapolateRight: "clamp",
  });

  // Spring animation — other person's bubble appears first
  const otherBubbleSpring = spring({
    frame,
    fps,
    config: { damping: 14, stiffness: 80 },
  });
  const otherBubbleY = interpolate(otherBubbleSpring, [0, 1], [60, 0]);
  const otherBubbleOpacity = interpolate(otherBubbleSpring, [0, 0.4], [0, 1], {
    extrapolateRight: "clamp",
  });

  // Spring animation — my bubble appears 0.3s later
  const delayFrames = Math.round(fps * 0.3);
  const myBubbleSpring = spring({
    frame: Math.max(0, frame - delayFrames),
    fps,
    config: { damping: 14, stiffness: 80 },
  });
  const myBubbleY = interpolate(myBubbleSpring, [0, 1], [60, 0]);
  const myBubbleOpacity = interpolate(myBubbleSpring, [0, 0.4], [0, 1], {
    extrapolateRight: "clamp",
  });

  // Input bar fades in after both bubbles
  const inputBarDelay = Math.round(fps * 0.6);
  const inputBarSpring = spring({
    frame: Math.max(0, frame - inputBarDelay),
    fps,
    config: { damping: 18, stiffness: 100 },
  });
  const inputBarOpacity = interpolate(inputBarSpring, [0, 0.5], [0, 1], {
    extrapolateRight: "clamp",
  });

  return (
    <AbsoluteFill style={{ backgroundColor: "#111", overflow: "hidden" }}>
      {/* Fullscreen image background */}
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
          style={{ background: "linear-gradient(135deg, #333 0%, #111 100%)" }}
        />
      )}

      {/* Chat area — bottom 60% */}
      <div
        style={{
          position: "absolute",
          bottom: 0,
          left: 0,
          right: 0,
          height: "60%",
          background: "rgba(0,0,0,0.5)",
          backdropFilter: "blur(10px)",
          WebkitBackdropFilter: "blur(10px)",
          display: "flex",
          flexDirection: "column",
          justifyContent: "flex-end",
          padding: "32px 28px 24px",
        }}
      >
        {/* Chat bubbles container */}
        <div
          style={{
            display: "flex",
            flexDirection: "column",
            gap: 12,
            marginBottom: 20,
          }}
        >
          {/* Other person's bubble (left) */}
          <div
            style={{
              display: "flex",
              justifyContent: "flex-start",
              transform: `translateY(${otherBubbleY}px)`,
              opacity: otherBubbleOpacity,
            }}
          >
            <div
              style={{
                backgroundColor: "#fff",
                borderRadius: 16,
                padding: "14px 20px",
                maxWidth: "70%",
                fontSize: 28,
                fontFamily: "'Noto Sans KR', sans-serif",
                fontWeight: 500,
                color: "#222",
                lineHeight: 1.4,
                wordBreak: "keep-all" as const,
              }}
            >
              이거 봤어?
            </div>
          </div>

          {/* My bubble (right) — subtitle text */}
          <div
            style={{
              display: "flex",
              justifyContent: "flex-end",
              transform: `translateY(${myBubbleY}px)`,
              opacity: myBubbleOpacity,
            }}
          >
            <div
              style={{
                backgroundColor: "#FEE500",
                borderRadius: 16,
                padding: "16px 22px",
                maxWidth: "75%",
                fontSize: 36,
                fontFamily: "'Noto Sans KR', sans-serif",
                fontWeight: 700,
                color: "#1A1A1A",
                lineHeight: 1.4,
                wordBreak: "keep-all" as const,
              }}
            >
              {text}
            </div>
          </div>
        </div>

        {/* Input bar */}
        <div
          style={{
            opacity: inputBarOpacity,
            borderRadius: 24,
            border: "1px solid rgba(255,255,255,0.3)",
            padding: "14px 24px",
            display: "flex",
            alignItems: "center",
          }}
        >
          <span
            style={{
              fontSize: 26,
              fontFamily: "'Noto Sans KR', sans-serif",
              fontWeight: 400,
              color: "rgba(255,255,255,0.45)",
            }}
          >
            메시지 입력
          </span>
        </div>
      </div>
    </AbsoluteFill>
  );
};
