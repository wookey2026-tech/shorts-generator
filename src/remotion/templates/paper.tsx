import React from "react";
import { AbsoluteFill, Img, interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { SubtitleRenderer } from "../subtitles/SubtitleRenderer";
import type { SubtitleStyle } from "../types";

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
}> = ({ imageUrl, text, subtitleStyle, subtitleFontSize, subtitleColor, subtitlePosition, slideIndex, subtitleDelay, subtitleRotation, subtitlePixelY }) => {
  const frame = useCurrentFrame();
  const { fps, durationInFrames } = useVideoConfig();

  const imgScale = interpolate(frame, [0, durationInFrames], [1, 1.04], { extrapolateRight: "clamp" });

  const b1 = spring({ frame: Math.max(0, frame - 3), fps, config: { damping: 16, stiffness: 80 } });
  const b2 = spring({ frame: Math.max(0, frame - 14), fps, config: { damping: 16, stiffness: 80 } });
  const inputBar = spring({ frame: Math.max(0, frame - 22), fps, config: { damping: 20, stiffness: 100 } });

  const bY = (s: number) => interpolate(s, [0, 1], [50, 0]);
  const bO = (s: number) => interpolate(s, [0, 0.5], [0, 1], { extrapolateRight: "clamp" });

  // Shorts scaled values (1080px width, ~2.25x from 375px mobile)
  const bubbleRadius = 27;
  const profileSize = 78;

  return (
    <AbsoluteFill style={{ backgroundColor: "#abc1d1", overflow: "hidden" }}>
      {/* Image fullscreen */}
      {imageUrl ? (
        <Img src={imageUrl} style={{ width: "100%", height: "100%", objectFit: "cover", transform: `scale(${imgScale})` }} />
      ) : (
        <AbsoluteFill style={{ background: "linear-gradient(135deg, #abc1d1 0%, #8faab8 100%)" }} />
      )}

      {/* Chat overlay - short, bottom only, light */}
      <div style={{
        position: "absolute", bottom: 0, left: 0, right: 0,
        background: "linear-gradient(transparent 0%, rgba(171,193,209,0.85) 40%)",
        padding: "80px 32px 28px",
        display: "flex", flexDirection: "column",
        justifyContent: "flex-end",
        gap: 24,
      }}>
        {/* Received bubble with profile pic */}
        <div style={{
          display: "flex", alignItems: "flex-start", gap: 14,
          transform: `translateY(${bY(b1)}px)`, opacity: bO(b1),
        }}>
          {/* Profile pic - rounded square */}
          <div style={{
            width: profileSize, height: profileSize, minWidth: profileSize,
            borderRadius: 24, backgroundColor: "#ddd", overflow: "hidden",
          }}>
            {imageUrl && <Img src={imageUrl} style={{ width: "100%", height: "100%", objectFit: "cover" }} />}
          </div>
          <div>
            <div style={{ fontSize: 24, color: "#1a1a1a", fontFamily: "'Noto Sans KR', sans-serif", fontWeight: 600, marginBottom: 6 }}>친구</div>
            <div style={{
              backgroundColor: "#fff",
              borderRadius: `0px ${bubbleRadius}px ${bubbleRadius}px ${bubbleRadius}px`,
              padding: "18px 24px",
              fontSize: 48, fontFamily: "'Noto Sans KR', sans-serif", fontWeight: 500,
              color: "#1a1a1a", lineHeight: 1.5,
            }}>
              이거 봤어? 😮
            </div>
            <div style={{ fontSize: 22, color: "rgba(0,0,0,0.45)", marginTop: 6 }}>오후 3:27</div>
          </div>
        </div>

        {/* Sent bubble - main subtitle */}
        <div style={{
          display: "flex", justifyContent: "flex-end", alignItems: "flex-end", gap: 8,
          transform: `translateY(${bY(b2)}px)`, opacity: bO(b2),
        }}>
          <div style={{ display: "flex", flexDirection: "column", alignItems: "flex-end", gap: 4 }}>
            <div style={{ fontSize: 22, color: "#fae100", fontWeight: 600 }}>1</div>
            <div style={{ fontSize: 22, color: "rgba(0,0,0,0.45)" }}>오후 3:28</div>
          </div>
          <div style={{
            backgroundColor: "#fae100",
            borderRadius: `${bubbleRadius}px 0px ${bubbleRadius}px ${bubbleRadius}px`,
            padding: "22px 30px", maxWidth: "75%",
            fontSize: 48, fontFamily: "'Pretendard Variable', 'Pretendard', sans-serif", fontWeight: 900,
            color: "#1a1a1a", lineHeight: 1.35,
            wordBreak: "keep-all" as const,
          }}>
            {text}
          </div>
        </div>

        {/* Input bar - bigger, with top margin */}
        <div style={{
          opacity: bO(inputBar),
          backgroundColor: "#eee",
          borderRadius: 12,
          padding: "14px 18px",
          marginTop: 16,
          display: "flex", alignItems: "center", gap: 12,
        }}>
          <div style={{ fontSize: 28, color: "rgba(0,0,0,0.4)" }}>+</div>
          <div style={{
            flex: 1, backgroundColor: "#fff", borderRadius: 22,
            border: "1px solid rgba(0,0,0,0.12)",
            padding: "14px 20px",
            fontSize: 32, fontFamily: "'Noto Sans KR', sans-serif",
            color: "rgba(0,0,0,0.35)",
          }}>
            메시지를 입력하세요
          </div>
          <div style={{
            width: 48, height: 48, borderRadius: 24,
            backgroundColor: "#fae100",
            display: "flex", alignItems: "center", justifyContent: "center",
            fontSize: 24, color: "#1a1a1a", fontWeight: 700,
          }}>↑</div>
        </div>
      </div>
      <SubtitleRenderer text={text} style={subtitleStyle as SubtitleStyle} fontSize={72} color='#fff' position='bottom' fontFamily="'Pretendard Variable', 'Pretendard', sans-serif" strokeWidth={16} />
    </AbsoluteFill>
  );
};
