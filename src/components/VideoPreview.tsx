"use client";

import React, { useMemo, useRef, useEffect } from "react";
import { Player, type PlayerRef } from "@remotion/player";
import { ShortsVideo } from "@/remotion/ShortsVideo";
import type { Slide, TemplateId, SubtitleStyle, TransitionId, EffectId } from "@/remotion/types";

type Props = {
  slides: Slide[];
  template: TemplateId;
  subtitleStyle: SubtitleStyle;
  transition: TransitionId;
  effect?: EffectId;
  subtitleRotation?: number;
  selectedSlideIndex?: number;
  onSubtitleMove?: (x: number, y: number) => void;
  onSubtitleResize?: (fontSize: number) => void;
  onSubtitleRotate?: (deg: number) => void;
  editMode?: boolean;
};

const TRANSITION_FRAMES = 15;

export default function VideoPreview({
  slides, template, subtitleStyle, transition, effect, subtitleRotation = 0,
  selectedSlideIndex = 0, onSubtitleMove, onSubtitleResize, onSubtitleRotate,
  editMode = false,
}: Props) {
  const playerRef = useRef<PlayerRef>(null);
  const wrapperRef = useRef<HTMLDivElement>(null);

  // editMode 변경 시 자막 보이는 프레임으로 이동
  useEffect(() => {
    const p = playerRef.current;
    if (!p) return;
    if (editMode) {
      p.pause();
      const fps = 30;
      let startFrame = 0;
      for (let i = 0; i < selectedSlideIndex && i < slides.length; i++) {
        startFrame += Math.round(slides[i].durationSec * fps) - TRANSITION_FRAMES;
      }
      p.seekTo(Math.max(0, startFrame + 20));
    }
  }, [editMode, selectedSlideIndex, slides]);

  // 외부 슬라이더 변경 시 Player 강제 리렌더
  useEffect(() => {
    const p = playerRef.current;
    if (!p) return;
    const frame = p.getCurrentFrame();
    p.seekTo(frame);
  }, [slides, subtitleRotation]);

  // 슬라이드 선택 시에만 해당 프레임으로 이동 (slides 변경은 제외)
  const prevSlideIdx = useRef(selectedSlideIndex);
  useEffect(() => {
    if (prevSlideIdx.current === selectedSlideIndex) return;
    prevSlideIdx.current = selectedSlideIndex;
    const p = playerRef.current;
    if (!p) return;
    p.pause();
    const fps = 30;
    let startFrame = 0;
    for (let i = 0; i < selectedSlideIndex && i < slides.length; i++) {
      startFrame += Math.round(slides[i].durationSec * fps) - TRANSITION_FRAMES;
    }
    p.seekTo(Math.max(0, startFrame + 20));
  }, [selectedSlideIndex, slides]);

  const inputProps = useMemo(
    () => ({
      slides, template, subtitleStyle, transition, effect,
      bgColor: "#000000", bgmUrl: "", bgmVolume: 0.15, subtitleRotation,
      editMode,
      editSlideIndex: selectedSlideIndex,
      onSubtitleMove,
      onSubtitleResize,
    }),
    [slides, template, subtitleStyle, transition, effect, subtitleRotation, editMode, selectedSlideIndex, onSubtitleMove, onSubtitleResize]
  );

  const durationInFrames = useMemo(() => {
    const fps = 30;
    const total = slides.reduce((acc, s) => acc + s.durationSec * fps, 0) - TRANSITION_FRAMES * Math.max(0, slides.length - 1);
    return Math.max(30, Math.round(total));
  }, [slides]);

  return (
    <div>
      {/* Player */}
      <div ref={wrapperRef} style={{ position: "relative" }}>
        <Player
          ref={playerRef}
          component={ShortsVideo}
          inputProps={inputProps}
          durationInFrames={durationInFrames}
          fps={30}
          compositionWidth={1080}
          compositionHeight={1920}
          style={{ width: "100%", aspectRatio: "9/16", borderRadius: 8 }}
          controls={!editMode}
          clickToPlay={!editMode}
          loop
          autoPlay={false}
        />
        {editMode && (
          <div style={{ position: "absolute", inset: 0, border: "2px solid rgba(99,102,241,0.3)", borderRadius: 8, pointerEvents: "none", zIndex: 10 }} />
        )}
      </div>
    </div>
  );
}
