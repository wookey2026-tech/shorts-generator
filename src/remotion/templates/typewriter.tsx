import React from "react";
import { AbsoluteFill, Img, interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { SubtitleRenderer } from "../subtitles/SubtitleRenderer";
import type { SubtitleStyle } from "../types";

export const SlideTypewriter: React.FC<{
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
}> = ({ imageUrl, text, subtitleStyle, subtitleFontSize, subtitleColor, subtitlePosition, slideIndex = 0, subtitleDelay, subtitleRotation, subtitlePixelY }) => {
  const frame = useCurrentFrame();
  const { fps, durationInFrames } = useVideoConfig();

  const imgScale = interpolate(frame, [0, durationInFrames], [1.0, 1.06], { extrapolateRight: "clamp" });
  const sfFont = "-apple-system, 'Helvetica Neue', sans-serif";

  const timeStr = "9:41";
  const days = ["일요일", "월요일", "화요일", "수요일", "목요일", "금요일", "토요일"];
  const now = new Date();
  const dateStr = `${now.getMonth() + 1}월 ${now.getDate()}일 ${days[now.getDay()]}`;

  const notif1 = spring({ frame: Math.max(0, frame - 5), fps, config: { damping: 20, stiffness: 80 } });
  const nY = interpolate(notif1, [0, 1], [-300, 0]);
  const nO = interpolate(notif1, [0, 0.4], [0, 1], { extrapolateRight: "clamp" });

  const notif2 = spring({ frame: Math.max(0, frame - 18), fps, config: { damping: 20, stiffness: 80 } });
  const n2O = interpolate(notif2, [0, 0.4], [0, 1], { extrapolateRight: "clamp" });

  const iconColors = [
    "linear-gradient(135deg, #8B5CF6, #3B82F6)",
    "linear-gradient(135deg, #F472B6, #EC4899)",
    "linear-gradient(135deg, #34D399, #059669)",
    "linear-gradient(135deg, #F59E0B, #EF4444)",
    "linear-gradient(135deg, #6366F1, #8B5CF6)",
  ];

  return (
    <AbsoluteFill style={{ backgroundColor: "#000", overflow: "hidden" }}>
      {/* Image fullscreen */}
      {imageUrl ? (
        <Img src={imageUrl} style={{ width: "100%", height: "100%", objectFit: "cover", transform: `scale(${imgScale})` }} />
      ) : (
        <AbsoluteFill style={{ background: "linear-gradient(180deg, #1a1a2e 0%, #0f3460 100%)" }} />
      )}

      {/* Apple logo - top center above time */}
      <div style={{
        position: "absolute", top: 65, left: "50%", transform: "translateX(-50%)",
        fontSize: 36, color: "rgba(255,255,255,0.7)", zIndex: 10,
        textShadow: "0 2px 8px rgba(0,0,0,0.4)",
      }}>

      </div>

      {/* Dynamic Island */}
      <div style={{
        position: "absolute", top: 12, left: "50%", transform: "translateX(-50%)",
        width: 160, height: 34, borderRadius: 17, backgroundColor: "#000", zIndex: 50,
      }} />

      {/* Time on image */}
      <div style={{ position: "absolute", top: 100, left: 0, right: 0, textAlign: "center" as const, zIndex: 10 }}>
        <div style={{ fontFamily: sfFont, fontSize: 90, fontWeight: 200, color: "#fff", letterSpacing: 4, lineHeight: 1, textShadow: "0 4px 20px rgba(0,0,0,0.5)" }}>
          {timeStr}
        </div>
        <div style={{ fontFamily: sfFont, fontSize: 24, fontWeight: 400, color: "#fff", marginTop: 8, textShadow: "0 2px 8px rgba(0,0,0,0.5)" }}>
          {dateStr}
        </div>
      </div>

      {/* Notifications - bottom, gradient overlay */}
      <div style={{
        position: "absolute", bottom: 0, left: 0, right: 0,
        background: "linear-gradient(transparent 0%, rgba(0,0,0,0.6) 30%)",
        padding: "100px 24px 60px",
        display: "flex", flexDirection: "column",
        justifyContent: "flex-end",
        gap: 16,
      }}>
        {/* Main notification - BIG */}
        <div style={{ opacity: nO, transform: `translateY(${nY}px)` }}>
          <div style={{
            borderRadius: 24, backgroundColor: "rgba(255,255,255,0.9)",
            backdropFilter: "blur(30px)",
            padding: "26px 26px", display: "flex", gap: 18, alignItems: "flex-start",
            boxShadow: "0 4px 30px rgba(0,0,0,0.2)",
          }}>
            <div style={{
              width: 56, height: 56, minWidth: 56, borderRadius: 16,
              background: iconColors[slideIndex % iconColors.length],
            }} />
            <div style={{ flex: 1 }}>
              <div style={{ fontSize: 20, fontWeight: 600, color: "#888", fontFamily: sfFont, marginBottom: 6 }}>Shorts</div>
              <div style={{
                fontSize: 48, fontWeight: 900, color: "#000",
                fontFamily: "'Pretendard Variable', 'Pretendard', sans-serif",
                lineHeight: 1.3, wordBreak: "keep-all" as const,
              }}>
                {text}
              </div>
            </div>
          </div>
        </div>

        {/* Secondary notification */}
        <div style={{ opacity: n2O * 0.5 }}>
          <div style={{
            borderRadius: 20, backgroundColor: "rgba(255,255,255,0.55)",
            backdropFilter: "blur(30px)",
            padding: "18px 24px", display: "flex", gap: 14, alignItems: "center",
          }}>
            <div style={{ width: 44, height: 44, minWidth: 44, borderRadius: 12, background: "linear-gradient(135deg, #A78BFA, #60A5FA)" }} />
            <div style={{ fontSize: 26, fontWeight: 400, color: "rgba(0,0,0,0.5)", fontFamily: sfFont }}>
              새로운 알림이 있습니다
            </div>
          </div>
        </div>
      </div>

      {/* Home bar */}
      <div style={{ position: "absolute", bottom: 14, left: 0, right: 0, display: "flex", justifyContent: "center", zIndex: 30 }}>
        <div style={{ width: 140, height: 5, borderRadius: 3, backgroundColor: "rgba(255,255,255,0.5)" }} />
      </div>
      <SubtitleRenderer text={text} style={subtitleStyle as SubtitleStyle} fontSize={72} color='#fff' position='bottom' fontFamily="'Pretendard Variable', 'Pretendard', sans-serif" strokeWidth={16} />
    </AbsoluteFill>
  );
};
