"use client";

import React, { useRef, useState, useCallback, useEffect } from "react";

type Props = {
  x: number;
  y: number;
  fontSize: number;
  onMove: (x: number, y: number) => void;
  onResize: (fontSize: number) => void;
};

const COMP_W = 1080;
const COMP_H = 1920;

export default function SubtitleDragOverlay({ x, y, fontSize, onMove, onResize }: Props) {
  const containerRef = useRef<HTMLDivElement>(null);
  const [dragging, setDragging] = useState(false);
  const dragStart = useRef({ mx: 0, my: 0, ox: 0, oy: 0 });

  // ref로 최신 콜백 유지 — useEffect 의존성에서 제외
  const onMoveRef = useRef(onMove);
  const onResizeRef = useRef(onResize);
  useEffect(() => { onMoveRef.current = onMove; }, [onMove]);
  useEffect(() => { onResizeRef.current = onResize; }, [onResize]);

  useEffect(() => {
    if (!dragging) return;
    const handleMouseMove = (e: MouseEvent) => {
      const rect = containerRef.current?.getBoundingClientRect();
      if (!rect) return;
      const dx = ((e.clientX - dragStart.current.mx) / rect.width) * COMP_W;
      const dy = ((e.clientY - dragStart.current.my) / rect.height) * COMP_H;
      const newX = Math.max(0, Math.min(COMP_W, dragStart.current.ox + dx));
      const newY = Math.max(100, Math.min(1800, dragStart.current.oy + dy));
      onMoveRef.current(Math.round(newX), Math.round(newY));
    };
    const handleMouseUp = () => setDragging(false);
    document.addEventListener("mousemove", handleMouseMove);
    document.addEventListener("mouseup", handleMouseUp);
    return () => {
      document.removeEventListener("mousemove", handleMouseMove);
      document.removeEventListener("mouseup", handleMouseUp);
    };
  }, [dragging]); // onMove 제거 — ref로 대체

  const handleMouseDown = useCallback((e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setDragging(true);
    dragStart.current = { mx: e.clientX, my: e.clientY, ox: x, oy: y };
  }, [x, y]);

  const handleWheel = useCallback((e: React.WheelEvent) => {
    e.preventDefault();
    e.stopPropagation();
    onResizeRef.current(Math.max(24, Math.min(160, fontSize + (e.deltaY > 0 ? -2 : 2))));
  }, [fontSize]);

  const leftPct = (x / COMP_W) * 100;
  const topPct = (y / COMP_H) * 100;

  return (
    <div
      ref={containerRef}
      className="absolute inset-0 z-20"
      style={{ cursor: dragging ? "grabbing" : "grab" }}
      onMouseDown={handleMouseDown}
      onWheel={handleWheel}
    >
      {/* 드래그 중 가이드라인 + 좌표 */}
      {dragging && (
        <>
          <div className="absolute left-0 right-0 border-t border-dashed border-indigo-400/40" style={{ top: `${topPct}%`, pointerEvents: "none" }} />
          <div className="absolute top-0 bottom-0 border-l border-dashed border-indigo-400/40" style={{ left: `${leftPct}%`, pointerEvents: "none" }} />
          <div className="absolute text-[10px] text-indigo-300 bg-black/60 px-2 py-1 rounded-full backdrop-blur-sm" style={{ left: `${leftPct}%`, top: `calc(${topPct}% + 20px)`, transform: "translateX(-50%)", pointerEvents: "none" }}>
            X:{x} Y:{y} · {fontSize}px
          </div>
        </>
      )}
    </div>
  );
}
