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
}> = ({
  imageUrl, text, subtitleStyle, subtitleFontSize, subtitleColor, subtitlePosition,
  slideIndex = 0, subtitleDelay, subtitleRotation, subtitlePixelY,
}) => {
  const frame = useCurrentFrame();
  const { fps, durationInFrames } = useVideoConfig();

  // Image: slow Ken Burns zoom
  const imgScale = interpolate(frame, [0, durationInFrames], [1.0, 1.06], { extrapolateRight: "clamp" });

  // Clock time - shifts every ~2 seconds based on frame
  const baseHour = 9;
  const baseMinute = 41;
  const minuteOffset = Math.floor(frame / (fps * 2));
  const displayMinute = (baseMinute + minuteOffset) % 60;
  const displayHour = (baseHour + Math.floor((baseMinute + minuteOffset) / 60)) % 24;
  const timeStr = `${String(displayHour).padStart(2, "0")}:${String(displayMinute).padStart(2, "0")}`;

  // Date display
  const days = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];
  const now = new Date();
  const dayName = days[now.getDay()];
  const monthDay = now.toLocaleDateString("en-US", { month: "long", day: "numeric" });
  const dateStr = `${dayName}, ${monthDay}`;

  // Notification card 1 (main subtitle): spring slide-in from top
  const notifSpring = spring({ frame, fps, config: { damping: 22, stiffness: 100, mass: 0.9 }, delay: 5 });
  const notifY = interpolate(notifSpring, [0, 1], [-300, 0]);
  const notifOpacity = interpolate(frame, [5, 15], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });

  // Notification card 2 (secondary): delayed spring
  const notif2Spring = spring({ frame, fps, config: { damping: 22, stiffness: 100, mass: 0.9 }, delay: 18 });
  const notif2Y = interpolate(notif2Spring, [0, 1], [-300, 0]);
  const notif2Opacity = interpolate(frame, [18, 28], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });

  const sfFont = "'SF Pro Display', 'Helvetica Neue', -apple-system, sans-serif";

  return (
    <AbsoluteFill style={{ backgroundColor: "#000", overflow: "hidden" }}>
      {/* Fullscreen wallpaper image */}
      {imageUrl ? (
        <Img src={imageUrl} style={{
          position: "absolute",
          top: 0, left: 0, width: "100%", height: "100%",
          objectFit: "cover",
          transform: `scale(${imgScale})`,
        }} />
      ) : (
        <div style={{
          position: "absolute", top: 0, left: 0, width: "100%", height: "100%",
          background: "linear-gradient(180deg, #1a1a2e 0%, #16213e 50%, #0f3460 100%)",
        }} />
      )}

      {/* Dynamic Island (pill notch) */}
      <div style={{
        position: "absolute",
        top: 15,
        left: "50%",
        transform: "translateX(-50%)",
        width: 180,
        height: 36,
        borderRadius: 18,
        backgroundColor: "#000",
        zIndex: 50,
      }} />

      {/* Status bar: signal left, battery+wifi right */}
      <div style={{
        position: "absolute",
        top: 18,
        left: 40,
        right: 40,
        display: "flex",
        justifyContent: "space-between",
        alignItems: "center",
        zIndex: 40,
      }}>
        {/* Signal dots (left) */}
        <div style={{ display: "flex", gap: 4, alignItems: "center" }}>
          <div style={{ width: 7, height: 7, borderRadius: "50%", backgroundColor: "rgba(255,255,255,0.9)" }} />
          <div style={{ width: 7, height: 7, borderRadius: "50%", backgroundColor: "rgba(255,255,255,0.9)" }} />
          <div style={{ width: 7, height: 7, borderRadius: "50%", backgroundColor: "rgba(255,255,255,0.9)" }} />
        </div>
        {/* Battery + WiFi (right) */}
        <div style={{
          display: "flex",
          gap: 8,
          alignItems: "center",
          fontFamily: sfFont,
          fontSize: 16,
          fontWeight: 500,
          color: "rgba(255,255,255,0.9)",
          textShadow: "0 1px 4px rgba(0,0,0,0.3)",
        }}>
          {/* WiFi icon (simplified SVG-like) */}
          <svg width="18" height="14" viewBox="0 0 18 14" fill="none">
            <path d="M9 12.5a1.5 1.5 0 110 3 1.5 1.5 0 010-3z" fill="rgba(255,255,255,0.9)" />
            <path d="M5.5 10.5a5 5 0 017 0" stroke="rgba(255,255,255,0.9)" strokeWidth="1.5" strokeLinecap="round" fill="none" />
            <path d="M2.5 7.5a9 9 0 0113 0" stroke="rgba(255,255,255,0.9)" strokeWidth="1.5" strokeLinecap="round" fill="none" />
            <path d="M0 4.5a13 13 0 0118 0" stroke="rgba(255,255,255,0.9)" strokeWidth="1.5" strokeLinecap="round" fill="none" />
          </svg>
          {/* Battery */}
          <div style={{ display: "flex", alignItems: "center", gap: 2 }}>
            <div style={{
              width: 28,
              height: 13,
              borderRadius: 4,
              border: "1.5px solid rgba(255,255,255,0.9)",
              padding: 1.5,
              display: "flex",
              alignItems: "stretch",
            }}>
              <div style={{
                flex: 1,
                borderRadius: 2,
                backgroundColor: "rgba(255,255,255,0.9)",
              }} />
            </div>
            <div style={{
              width: 3,
              height: 6,
              borderRadius: "0 2px 2px 0",
              backgroundColor: "rgba(255,255,255,0.9)",
            }} />
          </div>
        </div>
      </div>

      {/* Top: Clock */}
      <div style={{
        position: "absolute",
        top: 120,
        left: 0,
        right: 0,
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        zIndex: 10,
      }}>
        <div style={{
          fontFamily: sfFont,
          fontSize: 100,
          fontWeight: 300,
          color: "#fff",
          letterSpacing: 2,
          lineHeight: 1,
          textShadow: "0 2px 16px rgba(0,0,0,0.4)",
        }}>
          {timeStr}
        </div>
        <div style={{
          fontFamily: sfFont,
          fontSize: 24,
          fontWeight: 400,
          color: "#fff",
          marginTop: 8,
          letterSpacing: 0.5,
          textShadow: "0 1px 6px rgba(0,0,0,0.4)",
        }}>
          {dateStr}
        </div>
      </div>

      {/* Notification cards area */}
      <div style={{
        position: "absolute",
        bottom: 100,
        left: 24,
        right: 24,
        zIndex: 20,
        display: "flex",
        flexDirection: "column",
        gap: 12,
      }}>
        {/* Card 1: Main subtitle notification */}
        <div style={{
          opacity: notifOpacity,
          transform: `translateY(${notifY}px)`,
        }}>
          <div style={{
            borderRadius: 20,
            backgroundColor: "rgba(255,255,255,0.82)",
            backdropFilter: "blur(40px)",
            WebkitBackdropFilter: "blur(40px)",
            padding: "18px 20px",
            display: "flex",
            flexDirection: "row",
            alignItems: "flex-start",
            gap: 14,
            boxShadow: "0 2px 20px rgba(0,0,0,0.12)",
          }}>
            {/* App icon - gradient circle (purple→blue) */}
            <div style={{
              width: 42,
              height: 42,
              minWidth: 42,
              borderRadius: 12,
              background: "linear-gradient(135deg, #8B5CF6 0%, #3B82F6 100%)",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              marginTop: 2,
              boxShadow: "0 2px 8px rgba(99,102,241,0.3)",
            }}>
              <svg width="22" height="22" viewBox="0 0 22 22" fill="none">
                <circle cx="11" cy="11" r="8" stroke="rgba(255,255,255,0.95)" strokeWidth="1.8" fill="none" />
                <circle cx="11" cy="11" r="3" fill="rgba(255,255,255,0.95)" />
              </svg>
            </div>

            {/* Subtitle text */}
            <div style={{ flex: 1, minWidth: 0 }}>
              <SubtitleRenderer
                text={text}
                style={subtitleStyle as SubtitleStyle}
                fontSize={subtitleFontSize ?? 42}
                color="#000"
                position="center"
                fontFamily={sfFont}
                strokeWidth={0}
                slideIndex={slideIndex}
                delaySec={subtitleDelay}
                rotation={subtitleRotation}
                pixelY={null}
              />
            </div>
          </div>
        </div>

        {/* Card 2: Secondary notification */}
        <div style={{
          opacity: notif2Opacity,
          transform: `translateY(${notif2Y}px)`,
        }}>
          <div style={{
            borderRadius: 20,
            backgroundColor: "rgba(255,255,255,0.72)",
            backdropFilter: "blur(40px)",
            WebkitBackdropFilter: "blur(40px)",
            padding: "16px 20px",
            display: "flex",
            flexDirection: "row",
            alignItems: "center",
            gap: 14,
            boxShadow: "0 2px 16px rgba(0,0,0,0.08)",
          }}>
            {/* App icon - lighter gradient */}
            <div style={{
              width: 38,
              height: 38,
              minWidth: 38,
              borderRadius: 10,
              background: "linear-gradient(135deg, #A78BFA 0%, #60A5FA 100%)",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              opacity: 0.8,
            }}>
              <svg width="18" height="18" viewBox="0 0 18 18" fill="none">
                <rect x="4" y="4" width="10" height="10" rx="2" stroke="rgba(255,255,255,0.9)" strokeWidth="1.5" fill="none" />
              </svg>
            </div>

            {/* Fixed secondary text */}
            <div style={{
              flex: 1,
              fontFamily: sfFont,
              fontSize: 28,
              fontWeight: 400,
              color: "rgba(0,0,0,0.5)",
              letterSpacing: -0.3,
            }}>
              새로운 알림이 있습니다
            </div>
          </div>
        </div>
      </div>

      {/* iOS home bar */}
      <div style={{
        position: "absolute",
        bottom: 16,
        left: 0,
        right: 0,
        display: "flex",
        justifyContent: "center",
        zIndex: 30,
      }}>
        <div style={{
          width: 134,
          height: 5,
          borderRadius: 3,
          backgroundColor: "rgba(255,255,255,0.7)",
        }} />
      </div>
    </AbsoluteFill>
  );
};
