import React from "react";
import { interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import type { SubtitleStyle } from "../types";

type Props = {
  text: string;
  style: SubtitleStyle;
  fontSize?: number;
  fontFamily?: string;
  color?: string;
  strokeColor?: string;
  strokeWidth?: number;
  position?: "bottom" | "center" | "top";
  slideIndex?: number;
  delaySec?: number;
  rotation?: number;
  pixelY?: number | null;
};

export const SubtitleRenderer: React.FC<Props> = ({
  text,
  style,
  fontSize = 72,
  fontFamily,
  color = "#fff",
  strokeColor = "black",
  strokeWidth = 16,
  position = "bottom",
  slideIndex = 0,
  delaySec = 0,
  rotation = 0,
  pixelY,
}) => {
  const rawFrame = useCurrentFrame();
  const { fps, durationInFrames: rawDuration } = useVideoConfig();
  const delayF = Math.round(delaySec * fps);
  if (rawFrame < delayF) return null;
  const frame = rawFrame - delayF;
  const durationInFrames = rawDuration - delayF;

  // 템플릿이 지정한 position 그대로 사용 (교대 로직 제거)
  const posY: React.CSSProperties = pixelY != null
    ? { top: pixelY }
    : position === "bottom"
      ? { bottom: 200 }
      : position === "top"
        ? { top: 200 }
        : { top: "50%", transform: "translateY(-50%)" };

  const base: React.CSSProperties = {
    position: "absolute",
    left: 60,
    right: 60,
    display: "flex",
    justifyContent: "center",
    alignItems: "center",
    flexWrap: "wrap",
    ...(rotation !== 0 ? { transform: `rotate(${rotation}deg)` } : {}),
    ...posY,
  };

  const txt: React.CSSProperties = {
    fontSize,
    fontWeight: 900,
    fontFamily: fontFamily || "'Pretendard Variable', 'Pretendard', sans-serif",
    textAlign: "center" as const,
    lineHeight: 1.25,
    color,
    WebkitTextStroke: strokeWidth > 0 ? `${strokeWidth}px ${strokeColor}` : undefined,
    paintOrder: "stroke" as const,
    textTransform: "uppercase" as const,
    wordBreak: "keep-all" as const,
    maxWidth: "100%",
  };

  const sp = (delay = 5, damp = 200, dur = 5) =>
    spring({ frame: frame - delay, fps, config: { damping: damp }, durationInFrames: dur });

  const op = (s = 3, e = 12) =>
    interpolate(frame, [s, e], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });

  switch (style) {
    // 1. Snap - 즉시 등장
    case "snap": {
      const p = sp(5, 200, 5);
      return <div style={base}><div style={{ ...txt, opacity: op(), transform: `translateY(${interpolate(p, [0, 1], [50, 0])}px) scale(${interpolate(p, [0, 1], [0.8, 1])})` }}>{text}</div></div>;
    }
    // 2. Typing - 타자기
    case "typing": {
      const chars = Math.floor(interpolate(frame, [8, 8 + text.length * 2], [0, text.length], { extrapolateLeft: "clamp", extrapolateRight: "clamp" }));
      return <div style={base}><div style={txt}>{text.slice(0, chars)}{chars < text.length && frame % 15 < 8 && <span style={{ opacity: 0.8 }}>|</span>}</div></div>;
    }
    // 3. Bounce - 단어별 바운스
    case "bounce": {
      const words = text.split(" ");
      return <div style={base}><div style={{ ...txt, display: "flex", flexWrap: "wrap", justifyContent: "center", gap: "0 16px" }}>{words.map((w, i) => {
        const s = spring({ frame: frame - 5 - i * 4, fps, config: { damping: 10, mass: 0.5, stiffness: 200 } });
        return <span key={i} style={{ display: "inline-block", transform: `translateY(${interpolate(s, [0, 1], [60, 0])}px) scale(${interpolate(s, [0, 1], [0, 1])})` }}>{w}</span>;
      })}</div></div>;
    }
    // 4. Highlight - 단어별 하이라이트
    case "highlight": {
      const words = text.split(" ");
      const pw = 60 / Math.max(words.length, 1);
      return <div style={base}><div style={{ ...txt, opacity: op(), display: "flex", flexWrap: "wrap", justifyContent: "center", gap: "0 12px" }}>{words.map((w, i) => {
        const active = frame >= i * pw + 5 && frame < (i + 1) * pw + 5;
        return <span key={i} style={{ color: active ? "#39E508" : color, backgroundColor: active ? "rgba(57,229,8,0.15)" : "transparent", borderRadius: 8, padding: active ? "2px 8px" : "2px 0" }}>{w}</span>;
      })}</div></div>;
    }
    // 5. Fade - 부드러운 페이드
    case "fade": {
      const o = interpolate(frame, [10, 30], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
      const y = interpolate(frame, [10, 30], [30, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
      return <div style={base}><div style={{ ...txt, opacity: o, transform: `translateY(${y}px)` }}>{text}</div></div>;
    }
    // 6. Glow - 글로우 효과
    case "glow": {
      const p = sp(3, 200, 8);
      const pulse = 0.6 + Math.sin(frame * 0.15) * 0.4;
      return <div style={base}><div style={{ ...txt, opacity: op(2, 15), transform: `scale(${interpolate(p, [0, 1], [0.9, 1])})`, textShadow: `0 0 ${20 * pulse}px #fff, 0 0 ${40 * pulse}px #6366f1, 0 0 ${60 * pulse}px #6366f1` }}>{text}</div></div>;
    }
    // 7. Neon - 네온 사인 (테두리 보강)
    case "neon": {
      const flicker = frame < 15 ? (frame % 4 < 2 ? 1 : 0.3) : 1;
      return <div style={base}><div style={{ ...txt, color: "#fff", WebkitTextStroke: `4px #ff6bff`, paintOrder: "stroke" as const, opacity: flicker, textShadow: "0 0 10px #ff6bff, 0 0 30px #ff6bff, 0 0 60px #ff00ff, 0 0 80px #ff00ff, 0 2px 4px rgba(0,0,0,0.8)" }}>{text}</div></div>;
    }
    // 8. Shake - 흔들림
    case "shake": {
      const shakeX = frame < 20 ? Math.sin(frame * 2) * 8 : Math.sin(frame * 0.5) * 2;
      const shakeY = frame < 20 ? Math.cos(frame * 2.5) * 5 : 0;
      return <div style={base}><div style={{ ...txt, opacity: op(2, 8), transform: `translate(${shakeX}px, ${shakeY}px)` }}>{text}</div></div>;
    }
    // 9. Pop - 탄성 팝
    case "pop": {
      const s = spring({ frame: frame - 3, fps, config: { damping: 8, stiffness: 200, mass: 0.5 } });
      return <div style={base}><div style={{ ...txt, opacity: op(2, 8), transform: `scale(${interpolate(s, [0, 1], [0, 1])})` }}>{text}</div></div>;
    }
    // 10. Slide Left
    case "slide-left": {
      const s = sp(3, 200, 10);
      return <div style={base}><div style={{ ...txt, opacity: op(2, 12), transform: `translateX(${interpolate(s, [0, 1], [-400, 0])}px)` }}>{text}</div></div>;
    }
    // 11. Slide Right
    case "slide-right": {
      const s = sp(3, 200, 10);
      return <div style={base}><div style={{ ...txt, opacity: op(2, 12), transform: `translateX(${interpolate(s, [0, 1], [400, 0])}px)` }}>{text}</div></div>;
    }
    // 12. Slide Up
    case "slide-up": {
      const s = sp(3, 200, 10);
      return <div style={base}><div style={{ ...txt, opacity: op(2, 12), transform: `translateY(${interpolate(s, [0, 1], [200, 0])}px)` }}>{text}</div></div>;
    }
    // 13. Wave - 글자별 웨이브
    case "wave": {
      const chars = text.split("");
      return <div style={base}><div style={{ ...txt, display: "flex", justifyContent: "center", flexWrap: "wrap" }}>{chars.map((c, i) => {
        const y = Math.sin((frame - i * 2) * 0.2) * 15;
        return <span key={i} style={{ display: "inline-block", transform: `translateY(${y}px)`, opacity: op(i * 0.5, i * 0.5 + 10) }}>{c === " " ? "\u00A0" : c}</span>;
      })}</div></div>;
    }
    // 14. Blur In - 블러에서 선명
    case "blur-in": {
      const blur = interpolate(frame, [5, 25], [20, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
      return <div style={base}><div style={{ ...txt, opacity: op(3, 20), filter: `blur(${blur}px)` }}>{text}</div></div>;
    }
    // 15. Color Shift - 색상 전환
    case "color-shift": {
      const hue = interpolate(frame, [0, durationInFrames], [0, 360], { extrapolateRight: "clamp" });
      return <div style={base}><div style={{ ...txt, opacity: op(), color: `hsl(${hue}, 80%, 65%)`, WebkitTextStroke: `${strokeWidth}px rgba(0,0,0,0.8)` }}>{text}</div></div>;
    }
    // 16. Outline Pulse - 아웃라인 펄스 (가독성 보강)
    case "outline-pulse": {
      const pulse = 10 + Math.sin(frame * 0.2) * 6;
      return <div style={base}><div style={{ ...txt, opacity: op(), color: "#fff", WebkitTextStroke: `${pulse}px rgba(255,255,255,0.8)`, paintOrder: "stroke" as const, textShadow: `0 0 ${pulse}px rgba(255,255,255,0.5), 0 2px 8px rgba(0,0,0,0.8)` }}>{text}</div></div>;
    }
    // 17. Rotate In - 회전 등장
    case "rotate-in": {
      const s = sp(3, 100, 12);
      const rot = interpolate(s, [0, 1], [-15, 0]);
      const sc = interpolate(s, [0, 1], [0.5, 1]);
      return <div style={base}><div style={{ ...txt, opacity: op(3, 15), transform: `rotate(${rot}deg) scale(${sc})` }}>{text}</div></div>;
    }
    // 18. Glitch - 글리치
    case "glitch": {
      const gx = frame % 5 === 0 ? ((frame * 7 + 13) % 10 - 5) : 0;
      const isGlitch = frame % 8 < 2;
      return <div style={base}>
        <div style={{ ...txt, opacity: op(2, 8), transform: `translateX(${gx}px)` }}>{text}</div>
        {isGlitch && <div style={{ ...txt, position: "absolute", color: "#ff0040", opacity: 0.5, transform: `translateX(${gx + 4}px)`, mixBlendMode: "screen" }}>{text}</div>}
        {isGlitch && <div style={{ ...txt, position: "absolute", color: "#00ff40", opacity: 0.5, transform: `translateX(${gx - 4}px)`, mixBlendMode: "screen" }}>{text}</div>}
      </div>;
    }
    // 19. Karaoke - 노래방 채우기
    case "karaoke": {
      const fill = interpolate(frame, [5, durationInFrames - 10], [0, 100], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
      return <div style={base}><div style={{ ...txt, opacity: op(), background: `linear-gradient(90deg, #feca57 ${fill}%, #fff ${fill}%)`, WebkitBackgroundClip: "text", WebkitTextFillColor: "transparent", WebkitTextStroke: `${strokeWidth}px ${strokeColor}` }}>{text}</div></div>;
    }
    // 20. Split - 텍스트 분리 합체 (띄어쓰기 기준 분할)
    case "split": {
      const s = sp(3, 200, 10);
      const words = text.split(" ");
      const midIdx = Math.ceil(words.length / 2);
      const leftText = words.slice(0, midIdx).join(" ");
      const rightText = words.slice(midIdx).join(" ");
      const d = interpolate(s, [0, 1], [200, 0]);
      return <div style={base}><div style={txt}>
        <span style={{ display: "inline-block", transform: `translateX(-${d}px)`, opacity: op(2, 12) }}>{leftText}</span>
        <span style={{ display: "inline-block", transform: `translateX(${d}px)`, opacity: op(2, 12) }}>{rightText ? ` ${rightText}` : ""}</span>
      </div></div>;
    }
    default:
      return <div style={base}><div style={{ ...txt, opacity: op() }}>{text}</div></div>;
  }
};
