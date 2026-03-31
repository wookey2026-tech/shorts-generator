import React, { useCallback, useRef, useState } from "react";
import { useCurrentScale } from "remotion";

type Props = {
  x: number;
  y: number;
  fontSize: number;
  onMove: (x: number, y: number) => void;
  onResize: (fontSize: number) => void;
};

export const SubtitleDragHandle: React.FC<Props> = ({ x, y, fontSize, onMove, onResize }) => {
  const scale = useCurrentScale();
  const [dragging, setDragging] = useState(false);
  const initialPos = useRef({ mx: 0, my: 0, ox: 0, oy: 0 });
  const onMoveRef = useRef(onMove);
  const onResizeRef = useRef(onResize);
  onMoveRef.current = onMove;
  onResizeRef.current = onResize;

  const startDragging = useCallback((e: React.PointerEvent) => {
    e.stopPropagation();
    if (e.button !== 0) return;

    const startX = e.clientX;
    const startY = e.clientY;
    initialPos.current = { mx: startX, my: startY, ox: x, oy: y };
    setDragging(true);

    const onPointerMove = (ev: PointerEvent) => {
      const dx = (ev.clientX - startX) / scale;
      const dy = (ev.clientY - startY) / scale;
      const newX = Math.max(0, Math.min(1080, initialPos.current.ox + dx));
      const newY = Math.max(100, Math.min(1800, initialPos.current.oy + dy));
      onMoveRef.current(Math.round(newX), Math.round(newY));
    };

    const onPointerUp = () => {
      setDragging(false);
      window.removeEventListener("pointermove", onPointerMove);
      window.removeEventListener("pointerup", onPointerUp);
    };

    window.addEventListener("pointermove", onPointerMove, { passive: true });
    window.addEventListener("pointerup", onPointerUp, { once: true });
  }, [x, y, scale]);

  const handleWheel = useCallback((e: React.WheelEvent) => {
    e.stopPropagation();
    onResizeRef.current(Math.max(24, Math.min(160, fontSize + (e.deltaY > 0 ? -2 : 2))));
  }, [fontSize]);

  // 전체 화면 크기 드래그 영역 — 어디서든 잡을 수 있음
  return (
    <div
      onPointerDown={startDragging}
      onWheel={handleWheel}
      style={{
        position: "absolute",
        left: 0,
        top: 0,
        width: 1080,
        height: 1920,
        cursor: dragging ? "grabbing" : "grab",
        userSelect: "none",
        touchAction: "none",
        zIndex: 9999,
      }}
    >
      {/* 십자선 가이드 */}
      <div style={{
        position: "absolute",
        left: 0,
        right: 0,
        top: y,
        height: 2,
        background: dragging ? "rgba(99,102,241,0.5)" : "rgba(99,102,241,0.2)",
        pointerEvents: "none",
      }} />
      <div style={{
        position: "absolute",
        top: 0,
        bottom: 0,
        left: x,
        width: 2,
        background: dragging ? "rgba(99,102,241,0.5)" : "rgba(99,102,241,0.2)",
        pointerEvents: "none",
      }} />

      {/* 좌표 표시 */}
      <div style={{
        position: "absolute",
        left: x,
        top: y + 40,
        transform: "translateX(-50%)",
        fontSize: 28,
        color: "rgba(165,180,252,0.9)",
        background: "rgba(0,0,0,0.7)",
        padding: "6px 20px",
        borderRadius: 24,
        fontFamily: "monospace",
        pointerEvents: "none",
        whiteSpace: "nowrap",
      }}>
        X:{Math.round(x)} Y:{Math.round(y)} · {fontSize}px
      </div>

      {/* 힌트 */}
      <div style={{
        position: "absolute",
        top: 40,
        left: "50%",
        transform: "translateX(-50%)",
        fontSize: 26,
        color: "rgba(255,255,255,0.5)",
        background: "rgba(0,0,0,0.5)",
        padding: "8px 24px",
        borderRadius: 24,
        pointerEvents: "none",
        whiteSpace: "nowrap",
      }}>
        드래그: 이동 · 스크롤: 크기
      </div>
    </div>
  );
};
