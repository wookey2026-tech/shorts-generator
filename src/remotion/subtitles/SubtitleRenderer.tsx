import React, { useCallback, useRef, useState } from "react";
import { interpolate, spring, useCurrentFrame, useVideoConfig, useCurrentScale } from "remotion";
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
  pixelX?: number | null;
  editMode?: boolean;
  onMove?: (x: number, y: number) => void;
  onResize?: (fontSize: number) => void;
  onRotate?: (deg: number) => void;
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
  pixelX,
  editMode = false,
  onMove,
  onResize,
  onRotate,
}) => {
  const rawFrame = useCurrentFrame();
  const { fps, durationInFrames: rawDuration } = useVideoConfig();
  const scale = useCurrentScale();
  const [selected, setSelected] = useState(false);
  const [dragType, setDragType] = useState<"none" | "move" | "resize" | "rotate">("none");
  const startRef = useRef({ mx: 0, my: 0, ox: 0, oy: 0, oSize: 72 });
  const onMoveRef = useRef(onMove);
  const onResizeRef = useRef(onResize);
  const onRotateRef = useRef(onRotate);
  onMoveRef.current = onMove;
  onResizeRef.current = onResize;
  onRotateRef.current = onRotate;

  const handlePointerDown = useCallback((e: React.PointerEvent) => {
    if (!editMode) return;
    e.stopPropagation();
    if (e.button !== 0) return;
    setSelected(true);

    setDragType("move");
    const startX = e.clientX;
    const startY = e.clientY;
    const ox = pixelX ?? 540;
    const oy = pixelY ?? 1720;

    const SNAP_THRESHOLD = 20;
    const CENTER_X = 540;
    const CENTER_Y = 960;
    const onPointerMove = (ev: PointerEvent) => {
      const dx = (ev.clientX - startX) / scale;
      const dy = (ev.clientY - startY) / scale;
      let newX = Math.max(0, Math.min(1080, ox + dx));
      let newY = Math.max(100, Math.min(1800, oy + dy));
      // 중앙 스냅
      if (Math.abs(newX - CENTER_X) < SNAP_THRESHOLD) newX = CENTER_X;
      if (Math.abs(newY - CENTER_Y) < SNAP_THRESHOLD) newY = CENTER_Y;
      onMoveRef.current?.(Math.round(newX), Math.round(newY));
    };
    const onPointerUp = () => {
      setDragType("none");
      window.removeEventListener("pointermove", onPointerMove);
      window.removeEventListener("pointerup", onPointerUp);
    };
    window.addEventListener("pointermove", onPointerMove, { passive: true });
    window.addEventListener("pointerup", onPointerUp, { once: true });
  }, [editMode, pixelX, pixelY, fontSize, scale]);

  const handleResizeDown = useCallback((e: React.PointerEvent) => {
    if (!editMode) return;
    e.stopPropagation();
    setDragType("resize");
    startRef.current = { ...startRef.current, my: e.clientY, oSize: fontSize };

    const onPointerMove = (ev: PointerEvent) => {
      const dy = (ev.clientY - startRef.current.my) / scale;
      const newSize = Math.max(24, Math.min(160, Math.round(startRef.current.oSize + dy * 0.5)));
      onResizeRef.current?.(newSize);
    };
    const onPointerUp = () => {
      setDragType("none");
      window.removeEventListener("pointermove", onPointerMove);
      window.removeEventListener("pointerup", onPointerUp);
    };
    window.addEventListener("pointermove", onPointerMove, { passive: true });
    window.addEventListener("pointerup", onPointerUp, { once: true });
  }, [editMode, fontSize, scale]);

  const handleRotateDown = useCallback((e: React.PointerEvent) => {
    if (!editMode) return;
    e.stopPropagation();
    setDragType("rotate");
    const rect = (e.target as HTMLElement).closest("[data-subtitle-box]")?.getBoundingClientRect();
    if (!rect) return;
    const cx = rect.left + rect.width / 2;
    const cy = rect.top + rect.height / 2;

    const onPointerMove = (ev: PointerEvent) => {
      const angle = Math.atan2(ev.clientY - cy, ev.clientX - cx) * (180 / Math.PI) + 90;
      onRotateRef.current?.(Math.round(angle / 5) * 5);
    };
    const onPointerUp = () => {
      setDragType("none");
      window.removeEventListener("pointermove", onPointerMove);
      window.removeEventListener("pointerup", onPointerUp);
    };
    window.addEventListener("pointermove", onPointerMove, { passive: true });
    window.addEventListener("pointerup", onPointerUp, { once: true });
  }, [editMode]);
  const delayF = Math.round(delaySec * fps);
  if (rawFrame < delayF) return null;
  const frame = rawFrame - delayF;
  const durationInFrames = rawDuration - delayF;

  // 템플릿이 지정한 position 그대로 사용 (교대 로직 제거)
  const hasPixelY = pixelY != null;
  const posY: React.CSSProperties = hasPixelY
    ? { top: pixelY }
    : position === "bottom"
      ? { bottom: 200 }
      : position === "top"
        ? { top: 200 }
        : { top: "50%" };

  const needsCenterY = hasPixelY || position === "center";
  const transformParts: string[] = [];
  if (needsCenterY) transformParts.push("translateY(-50%)");
  if (rotation !== 0) transformParts.push(`rotate(${rotation}deg)`);

  const hasPixelX = pixelX != null;
  if (hasPixelX) transformParts.push("translateX(-50%)");

  const base: React.CSSProperties = {
    position: "absolute",
    ...(hasPixelX ? { left: pixelX, width: "auto", maxWidth: 960 } : { left: 60, right: 60 }),
    display: "flex",
    justifyContent: "center",
    alignItems: "center",
    flexWrap: "wrap",
    ...(transformParts.length > 0 ? { transform: transformParts.join(" ") } : {}),
    ...posY,
    ...(editMode ? {
      cursor: dragType === "move" ? "grabbing" : "grab",
      userSelect: "none" as const,
      touchAction: "none" as const,
      outline: selected ? "3px solid rgba(129,140,248,0.8)" : "2px dashed rgba(129,140,248,0.4)",
      outlineOffset: 6,
      borderRadius: 6,
      zIndex: 9999,
    } : {}),
  };

  // 편집 모드 래퍼: base div에 이벤트 핸들러 + 핸들 UI 추가
  const wrapWithEdit = (content: React.ReactNode) => {
    if (!editMode) return content;
    return (
      <>
        {content}
        {/* 모드 힌트 */}
        {dragType === "none" && (
          <div style={{
            position: "absolute",
            bottom: 10, left: "50%",
            transform: "translateX(-50%)",
            fontSize: 20, color: "rgba(255,255,255,0.5)",
            background: "rgba(0,0,0,0.5)",
            padding: "4px 16px", borderRadius: 16,
            pointerEvents: "none", whiteSpace: "nowrap",
          }}>
            드래그로 이동
          </div>
        )}
        {/* 드래그 중 가로세로 가이드라인 — 전체 컴포지션 크기 기준 */}
        {dragType === "move" && pixelY != null && (
          <>
            {/* 가로선 — 텍스트 중앙 */}
            <div style={{ position: "absolute", left: -540, width: 1080, top: "50%", height: 3, background: "rgba(99,102,241,0.8)", pointerEvents: "none", zIndex: 9998, transform: "translateY(-50%)" }} />
            {/* 세로선 */}
            <div style={{ position: "absolute", top: -960, height: 1920, left: "50%", width: 3, background: "rgba(99,102,241,0.8)", pointerEvents: "none", zIndex: 9998, transform: "translateX(-50%)" }} />
          </>
        )}
        {/* 좌표 표시 */}
        {dragType !== "none" && (
          <div style={{
            position: "absolute",
            bottom: -36, left: "50%",
            transform: "translateX(-50%)",
            fontSize: 22, color: "#a5b4fc",
            background: "rgba(0,0,0,0.8)",
            padding: "4px 16px", borderRadius: 16,
            fontFamily: "monospace", fontWeight: 600,
            pointerEvents: "none", whiteSpace: "nowrap",
          }}>
            {dragType === "move" && `X:${pixelX ?? 540} Y:${pixelY ?? 1720}`}
            {dragType === "resize" && `${fontSize}px`}
            {dragType === "rotate" && `${rotation}°`}
          </div>
        )}
      </>
    );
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

  // 편집 모드: base div에 이벤트 핸들러 추가
  // 스크롤 리사이즈 — selected 상태일 때 document 레벨로 캡처
  const fontSizeRef = useRef(fontSize);
  fontSizeRef.current = fontSize;
  React.useEffect(() => {
    if (!editMode || !selected) return;
    const handleWheel = (e: WheelEvent) => {
      e.preventDefault();
      const delta = e.deltaY > 0 ? -4 : 4;
      onResizeRef.current?.(Math.max(24, Math.min(160, fontSizeRef.current + delta)));
    };
    document.addEventListener("wheel", handleWheel, { passive: false });
    return () => document.removeEventListener("wheel", handleWheel);
  }, [editMode, selected]);

  const baseProps = editMode ? { onPointerDown: handlePointerDown, "data-subtitle-box": true } : {};

  // 모든 case를 래핑하는 헬퍼
  const B: React.FC<{ children: React.ReactNode }> = ({ children }) => (
    <div style={base} {...baseProps}>{children}{wrapWithEdit(null)}</div>
  );

  switch (style) {
    // 1. Snap - 즉시 등장
    case "snap": {
      const p = sp(5, 200, 5);
      return <B><div style={{ ...txt, opacity: op(), transform: `translateY(${interpolate(p, [0, 1], [50, 0])}px) scale(${interpolate(p, [0, 1], [0.8, 1])})` }}>{text}</div></B>;
    }
    // 2. Typing - 타자기
    case "typing": {
      const chars = Math.floor(interpolate(frame, [8, 8 + text.length * 2], [0, text.length], { extrapolateLeft: "clamp", extrapolateRight: "clamp" }));
      return <B><div style={txt}>{text.slice(0, chars)}{chars < text.length && frame % 15 < 8 && <span style={{ opacity: 0.8 }}>|</span>}</div></B>;
    }
    // 3. Bounce - 단어별 바운스
    case "bounce": {
      const words = text.split(" ");
      return <B><div style={{ ...txt, display: "flex", flexWrap: "wrap", justifyContent: "center", gap: "0 16px" }}>{words.map((w, i) => {
        const s = spring({ frame: frame - 5 - i * 4, fps, config: { damping: 10, mass: 0.5, stiffness: 200 } });
        return <span key={i} style={{ display: "inline-block", transform: `translateY(${interpolate(s, [0, 1], [60, 0])}px) scale(${interpolate(s, [0, 1], [0, 1])})` }}>{w}</span>;
      })}</div></B>;
    }
    // 4. Highlight - 단어별 하이라이트
    case "highlight": {
      const words = text.split(" ");
      const pw = 60 / Math.max(words.length, 1);
      return <B><div style={{ ...txt, opacity: op(), display: "flex", flexWrap: "wrap", justifyContent: "center", gap: "0 12px" }}>{words.map((w, i) => {
        const active = frame >= i * pw + 5 && frame < (i + 1) * pw + 5;
        return <span key={i} style={{ color: active ? "#39E508" : color, backgroundColor: active ? "rgba(57,229,8,0.15)" : "transparent", borderRadius: 8, padding: active ? "2px 8px" : "2px 0" }}>{w}</span>;
      })}</div></B>;
    }
    // 5. Fade - 부드러운 페이드
    case "fade": {
      const o = interpolate(frame, [10, 30], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
      const y = interpolate(frame, [10, 30], [30, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
      return <B><div style={{ ...txt, opacity: o, transform: `translateY(${y}px)` }}>{text}</div></B>;
    }
    // 6. Glow - 글로우 효과
    case "glow": {
      const p = sp(3, 200, 8);
      const pulse = 0.6 + Math.sin(frame * 0.15) * 0.4;
      return <B><div style={{ ...txt, opacity: op(2, 15), transform: `scale(${interpolate(p, [0, 1], [0.9, 1])})`, textShadow: `0 0 ${20 * pulse}px #fff, 0 0 ${40 * pulse}px #6366f1, 0 0 ${60 * pulse}px #6366f1` }}>{text}</div></B>;
    }
    // 7. Neon - 네온 사인 (테두리 보강)
    case "neon": {
      const flicker = frame < 15 ? (frame % 4 < 2 ? 1 : 0.3) : 1;
      return <B><div style={{ ...txt, color: "#fff", WebkitTextStroke: `4px #ff6bff`, paintOrder: "stroke" as const, opacity: flicker, textShadow: "0 0 10px #ff6bff, 0 0 30px #ff6bff, 0 0 60px #ff00ff, 0 0 80px #ff00ff, 0 2px 4px rgba(0,0,0,0.8)" }}>{text}</div></B>;
    }
    // 8. Shake - 흔들림
    case "shake": {
      const shakeX = frame < 20 ? Math.sin(frame * 2) * 8 : Math.sin(frame * 0.5) * 2;
      const shakeY = frame < 20 ? Math.cos(frame * 2.5) * 5 : 0;
      return <B><div style={{ ...txt, opacity: op(2, 8), transform: `translate(${shakeX}px, ${shakeY}px)` }}>{text}</div></B>;
    }
    // 9. Pop - 탄성 팝
    case "pop": {
      const s = spring({ frame: frame - 3, fps, config: { damping: 8, stiffness: 200, mass: 0.5 } });
      return <B><div style={{ ...txt, opacity: op(2, 8), transform: `scale(${interpolate(s, [0, 1], [0, 1])})` }}>{text}</div></B>;
    }
    // 10. Slide Left
    case "slide-left": {
      const s = sp(3, 200, 10);
      return <B><div style={{ ...txt, opacity: op(2, 12), transform: `translateX(${interpolate(s, [0, 1], [-400, 0])}px)` }}>{text}</div></B>;
    }
    // 11. Slide Right
    case "slide-right": {
      const s = sp(3, 200, 10);
      return <B><div style={{ ...txt, opacity: op(2, 12), transform: `translateX(${interpolate(s, [0, 1], [400, 0])}px)` }}>{text}</div></B>;
    }
    // 12. Slide Up
    case "slide-up": {
      const s = sp(3, 200, 10);
      return <B><div style={{ ...txt, opacity: op(2, 12), transform: `translateY(${interpolate(s, [0, 1], [200, 0])}px)` }}>{text}</div></B>;
    }
    // 13. Wave - 글자별 웨이브
    case "wave": {
      const chars = text.split("");
      return <B><div style={{ ...txt, display: "flex", justifyContent: "center", flexWrap: "wrap" }}>{chars.map((c, i) => {
        const y = Math.sin((frame - i * 2) * 0.2) * 15;
        return <span key={i} style={{ display: "inline-block", transform: `translateY(${y}px)`, opacity: op(i * 0.5, i * 0.5 + 10) }}>{c === " " ? "\u00A0" : c}</span>;
      })}</div></B>;
    }
    // 14. Blur In - 블러에서 선명
    case "blur-in": {
      const blur = interpolate(frame, [5, 25], [20, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
      return <B><div style={{ ...txt, opacity: op(3, 20), filter: `blur(${blur}px)` }}>{text}</div></B>;
    }
    // 15. Color Shift - 색상 전환
    case "color-shift": {
      const hue = interpolate(frame, [0, durationInFrames], [0, 360], { extrapolateRight: "clamp" });
      return <B><div style={{ ...txt, opacity: op(), color: `hsl(${hue}, 80%, 65%)`, WebkitTextStroke: `${strokeWidth}px rgba(0,0,0,0.8)` }}>{text}</div></B>;
    }
    // 16. Outline Pulse - 아웃라인 펄스 (가독성 보강)
    case "outline-pulse": {
      const pulse = 10 + Math.sin(frame * 0.2) * 6;
      return <B><div style={{ ...txt, opacity: op(), color: "#fff", WebkitTextStroke: `${pulse}px rgba(255,255,255,0.8)`, paintOrder: "stroke" as const, textShadow: `0 0 ${pulse}px rgba(255,255,255,0.5), 0 2px 8px rgba(0,0,0,0.8)` }}>{text}</div></B>;
    }
    // 17. Rotate In - 회전 등장
    case "rotate-in": {
      const s = sp(3, 100, 12);
      const rot = interpolate(s, [0, 1], [-15, 0]);
      const sc = interpolate(s, [0, 1], [0.5, 1]);
      return <B><div style={{ ...txt, opacity: op(3, 15), transform: `rotate(${rot}deg) scale(${sc})` }}>{text}</div></B>;
    }
    // 18. Glitch - 글리치
    case "glitch": {
      const gx = frame % 5 === 0 ? ((frame * 7 + 13) % 10 - 5) : 0;
      const isGlitch = frame % 8 < 2;
      return <B>
        <div style={{ ...txt, opacity: op(2, 8), transform: `translateX(${gx}px)` }}>{text}</div>
        {isGlitch && <div style={{ ...txt, position: "absolute", color: "#ff0040", opacity: 0.5, transform: `translateX(${gx + 4}px)`, mixBlendMode: "screen" }}>{text}</div>}
        {isGlitch && <div style={{ ...txt, position: "absolute", color: "#00ff40", opacity: 0.5, transform: `translateX(${gx - 4}px)`, mixBlendMode: "screen" }}>{text}</div>}
      </B>;
    }
    // 19. Zoom Pop - 줌인 임팩트 등장
    case "karaoke": {
      const s = spring({ frame: frame - 5, fps, config: { damping: 12, stiffness: 200, mass: 0.8 } });
      const sc = interpolate(s, [0, 1], [3, 1]);
      const o = interpolate(frame, [3, 10], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
      return <B><div style={{ ...txt, opacity: o, transform: `scale(${sc})`, textShadow: "0 4px 20px rgba(0,0,0,0.6)" }}>{text}</div></B>;
    }
    // 20. Split - 단어별 좌우 분리 합체
    case "split": {
      const s = sp(3, 200, 10);
      const words = text.split(/(\s+)/); // 공백 포함 분할
      const d = interpolate(s, [0, 1], [120, 0]);
      return <B><div style={{ ...txt, display: "flex", flexWrap: "wrap", justifyContent: "center" }}>
        {words.map((w, i) => {
          if (w.trim() === "") return <span key={i} style={{ width: 24 }}>{" "}</span>;
          const goLeft = i % 4 < 2;
          return <span key={i} style={{ display: "inline-block", transform: `translateX(${goLeft ? -d : d}px)`, opacity: op(2, 12) }}>{w}</span>;
        })}
      </div></B>;
    }
    default:
      return <B><div style={{ ...txt, opacity: op() }}>{text}</div></B>;
  }
};
