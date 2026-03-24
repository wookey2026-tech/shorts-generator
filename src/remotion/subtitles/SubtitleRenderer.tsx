import React from "react";
import { interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import type { SubtitleStyle } from "../types";

type Props = {
  text: string;
  style: SubtitleStyle;
  fontSize?: number;
  color?: string;
  strokeColor?: string;
  strokeWidth?: number;
  position?: "bottom" | "center" | "top";
};

export const SubtitleRenderer: React.FC<Props> = ({
  text,
  style,
  fontSize = 72,
  color = "#fff",
  strokeColor = "black",
  strokeWidth = 16,
  position = "bottom",
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const positionStyle: React.CSSProperties = {
    bottom: position === "bottom" ? 200 : undefined,
    top: position === "top" ? 200 : position === "center" ? "50%" : undefined,
    transform: position === "center" ? "translateY(-50%)" : undefined,
  };

  const baseStyle: React.CSSProperties = {
    position: "absolute",
    left: 60,
    right: 60,
    display: "flex",
    justifyContent: "center",
    alignItems: "center",
    ...positionStyle,
  };

  const textBase: React.CSSProperties = {
    fontSize,
    fontWeight: 900,
    fontFamily: "'Noto Sans KR', 'Inter', sans-serif",
    textAlign: "center" as const,
    lineHeight: 1.25,
    color,
    WebkitTextStroke: `${strokeWidth}px ${strokeColor}`,
    paintOrder: "stroke" as const,
    textTransform: "uppercase" as const,
    whiteSpace: "pre-wrap" as const,
    wordBreak: "keep-all" as const,
    maxWidth: "100%",
  };

  if (style === "snap") return <SnapSubtitle frame={frame} fps={fps} text={text} baseStyle={baseStyle} textBase={textBase} />;
  if (style === "typing") return <TypingSubtitle frame={frame} text={text} baseStyle={baseStyle} textBase={textBase} />;
  if (style === "bounce") return <BounceSubtitle frame={frame} fps={fps} text={text} baseStyle={baseStyle} textBase={textBase} />;
  if (style === "highlight") return <HighlightSubtitle frame={frame} fps={fps} text={text} baseStyle={baseStyle} textBase={textBase} />;
  if (style === "fade") return <FadeSubtitle frame={frame} text={text} baseStyle={baseStyle} textBase={textBase} />;
  return null;
};

// 1. Snap - 공식 TikTok 템플릿 스타일 (damping:200 instant)
const SnapSubtitle: React.FC<{
  frame: number; fps: number; text: string;
  baseStyle: React.CSSProperties; textBase: React.CSSProperties;
}> = ({ frame, fps, text, baseStyle, textBase }) => {
  const enter = spring({ frame: frame - 5, fps, config: { damping: 200 }, durationInFrames: 5 });
  const scale = interpolate(enter, [0, 1], [0.8, 1]);
  const y = interpolate(enter, [0, 1], [50, 0]);
  const opacity = interpolate(frame, [3, 10], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });

  return (
    <div style={baseStyle}>
      <div style={{ ...textBase, opacity, transform: `translateY(${y}px) scale(${scale})` }}>
        {text}
      </div>
    </div>
  );
};

// 2. Typing - 타자기 효과
const TypingSubtitle: React.FC<{
  frame: number; text: string;
  baseStyle: React.CSSProperties; textBase: React.CSSProperties;
}> = ({ frame, text, baseStyle, textBase }) => {
  const charsVisible = Math.floor(
    interpolate(frame, [8, 8 + text.length * 2], [0, text.length], {
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
    })
  );
  const cursorVisible = frame % 15 < 8 && charsVisible < text.length;

  return (
    <div style={baseStyle}>
      <div style={textBase}>
        {text.slice(0, charsVisible)}
        {cursorVisible && <span style={{ opacity: 0.8 }}>|</span>}
      </div>
    </div>
  );
};

// 3. Bounce - 단어별 바운스 등장
const BounceSubtitle: React.FC<{
  frame: number; fps: number; text: string;
  baseStyle: React.CSSProperties; textBase: React.CSSProperties;
}> = ({ frame, fps, text, baseStyle, textBase }) => {
  const words = text.split(" ");

  return (
    <div style={baseStyle}>
      <div style={{ ...textBase, display: "flex", flexWrap: "wrap", justifyContent: "center", gap: "0 16px" }}>
        {words.map((word, i) => {
          const delay = 5 + i * 4;
          const s = spring({ frame: frame - delay, fps, config: { damping: 10, mass: 0.5, stiffness: 200 } });
          const scale = interpolate(s, [0, 1], [0, 1]);
          const y = interpolate(s, [0, 1], [60, 0]);
          return (
            <span key={i} style={{ display: "inline-block", transform: `translateY(${y}px) scale(${scale})` }}>
              {word}
            </span>
          );
        })}
      </div>
    </div>
  );
};

// 4. Highlight - 단어별 색상 하이라이트 (캡컷 스타일)
const HighlightSubtitle: React.FC<{
  frame: number; fps: number; text: string;
  baseStyle: React.CSSProperties; textBase: React.CSSProperties;
}> = ({ frame, fps, text, baseStyle, textBase }) => {
  const words = text.split(" ");
  const totalDuration = 60; // 약 2초간 하이라이트 순회
  const perWord = totalDuration / Math.max(words.length, 1);

  const enter = spring({ frame: frame - 5, fps, config: { damping: 200 }, durationInFrames: 5 });
  const opacity = interpolate(enter, [0, 1], [0, 1]);

  return (
    <div style={baseStyle}>
      <div style={{ ...textBase, opacity, display: "flex", flexWrap: "wrap", justifyContent: "center", gap: "0 12px" }}>
        {words.map((word, i) => {
          const wordStart = i * perWord;
          const wordEnd = (i + 1) * perWord;
          const isActive = frame >= wordStart + 5 && frame < wordEnd + 5;

          return (
            <span
              key={i}
              style={{
                display: "inline-block",
                color: isActive ? "#39E508" : "#fff",
                backgroundColor: isActive ? "rgba(57, 229, 8, 0.15)" : "transparent",
                borderRadius: isActive ? 8 : 0,
                padding: isActive ? "2px 8px" : "2px 0",
                transition: "all 0.1s",
              }}
            >
              {word}
            </span>
          );
        })}
      </div>
    </div>
  );
};

// 5. Fade - 부드러운 페이드인 + 슬라이드업
const FadeSubtitle: React.FC<{
  frame: number; text: string;
  baseStyle: React.CSSProperties; textBase: React.CSSProperties;
}> = ({ frame, text, baseStyle, textBase }) => {
  const opacity = interpolate(frame, [10, 30], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const y = interpolate(frame, [10, 30], [30, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });

  return (
    <div style={baseStyle}>
      <div style={{ ...textBase, opacity, transform: `translateY(${y}px)` }}>
        {text}
      </div>
    </div>
  );
};
