"use client";

import React, { useMemo, useRef, useCallback } from "react";
import { Player } from "@remotion/player";
import { ShortsVideo } from "@/remotion/ShortsVideo";
import type { Slide, TemplateId, SubtitleStyle, TransitionId } from "@/remotion/types";

type Props = {
  slides: Slide[];
  template: TemplateId;
  subtitleStyle: SubtitleStyle;
  transition: TransitionId;
  subtitleFontSize: number;
  subtitleColor: string;
  subtitlePosition: "bottom" | "center" | "top";
  subtitleDelay: number;
  subtitleRotation: number;
  subtitlePixelY: number | null;
  onSubtitlePixelYChange: (y: number | null) => void;
};

const TRANSITION_FRAMES = 15;
const VIDEO_HEIGHT = 1920;

export default function VideoPreview({
  slides,
  template,
  subtitleStyle,
  transition,
  subtitleFontSize,
  subtitleColor,
  subtitlePosition,
  subtitleDelay,
  subtitleRotation,
  subtitlePixelY,
  onSubtitlePixelYChange,
}: Props) {
  const containerRef = useRef<HTMLDivElement>(null);
  const draggingRef = useRef(false);

  const inputProps = useMemo(
    () => ({
      slides,
      template,
      subtitleStyle,
      transition,
      bgColor: "#000000",
      bgmUrl: "",
      bgmVolume: 0.15,
      subtitleFontSize,
      subtitleColor,
      subtitlePosition,
      subtitleDelay,
      subtitleRotation,
      subtitlePixelY,
    }),
    [slides, template, subtitleStyle, transition, subtitleFontSize, subtitleColor, subtitlePosition, subtitleDelay, subtitleRotation, subtitlePixelY]
  );

  const durationInFrames = useMemo(() => {
    const fps = 30;
    const total =
      slides.reduce((acc, s) => acc + s.durationSec * fps, 0) -
      TRANSITION_FRAMES * Math.max(0, slides.length - 1);
    return Math.max(30, Math.round(total));
  }, [slides]);

  const getVideoY = useCallback((clientY: number): number => {
    const el = containerRef.current;
    if (!el) return 960;
    const rect = el.getBoundingClientRect();
    const relY = Math.max(0, Math.min(clientY - rect.top, rect.height));
    return Math.round((relY / rect.height) * VIDEO_HEIGHT);
  }, []);

  const handleMouseDown = useCallback((e: React.MouseEvent) => {
    draggingRef.current = true;
    onSubtitlePixelYChange(getVideoY(e.clientY));
  }, [getVideoY, onSubtitlePixelYChange]);

  const handleMouseMove = useCallback((e: React.MouseEvent) => {
    if (!draggingRef.current) return;
    onSubtitlePixelYChange(getVideoY(e.clientY));
  }, [getVideoY, onSubtitlePixelYChange]);

  const handleMouseUp = useCallback(() => {
    draggingRef.current = false;
  }, []);

  return (
    <div ref={containerRef} style={{ position: "relative" }}>
      <Player
        component={ShortsVideo}
        inputProps={inputProps}
        durationInFrames={durationInFrames}
        fps={30}
        compositionWidth={1080}
        compositionHeight={1920}
        style={{ width: "100%", aspectRatio: "9/16" }}
        controls
        loop
        autoPlay={false}
      />
      {/* Drag overlay for subtitle Y positioning - bottom 40px reserved for Player controls */}
      <div
        onMouseDown={handleMouseDown}
        onMouseMove={handleMouseMove}
        onMouseUp={handleMouseUp}
        onMouseLeave={handleMouseUp}
        style={{
          position: "absolute",
          top: 0,
          left: 0,
          right: 0,
          bottom: 40,
          cursor: "ns-resize",
          zIndex: 10,
        }}
      />
      {subtitlePixelY != null && (
        <div
          style={{
            position: "absolute",
            left: 0,
            right: 0,
            top: `${(subtitlePixelY / VIDEO_HEIGHT) * 100}%`,
            height: 2,
            backgroundColor: "rgba(99,102,241,0.7)",
            pointerEvents: "none",
            zIndex: 11,
          }}
        />
      )}
    </div>
  );
}
