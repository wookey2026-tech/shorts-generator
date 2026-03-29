import React from "react";
import { AbsoluteFill, Img, interpolate, useCurrentFrame, useVideoConfig } from "remotion";

const FONT = "'Pretendard', sans-serif";
const SHADOW = "0 1px 6px rgba(0,0,0,0.7)";

const IconBtn: React.FC<{ emoji: string; label: string; size?: number }> = ({
  emoji, label, size = 40,
}) => (
  <div style={{ display: "flex", flexDirection: "column", alignItems: "center", marginBottom: 20 }}>
    <div style={{ fontSize: size, textShadow: SHADOW, lineHeight: 1 }}>{emoji}</div>
    <div style={{
      fontSize: 13, color: "#fff", fontFamily: FONT, fontWeight: 600,
      textShadow: SHADOW, marginTop: 4,
    }}>{label}</div>
  </div>
);

export const SlideComic: React.FC<{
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
}> = ({ imageUrl, text, subtitleFontSize }) => {
  const frame = useCurrentFrame();
  const { durationInFrames } = useVideoConfig();

  // Slow Ken Burns
  const bgScale = interpolate(frame, [0, durationInFrames], [1.0, 1.06], { extrapolateRight: "clamp" });

  // Rotating music disc
  const discRotation = (frame / 30) * 360 * 0.25; // 1 revolution per 4 seconds at 30fps

  // Music marquee scroll
  const marqueeX = interpolate(frame, [0, durationInFrames], [320, -600], { extrapolateRight: "clamp" });

  // Subtitle fade in
  const textOpacity = interpolate(frame, [4, 14], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });

  return (
    <AbsoluteFill style={{ backgroundColor: "#000", overflow: "hidden", fontFamily: FONT }}>
      {/* Fullscreen image */}
      {imageUrl ? (
        <Img src={imageUrl} style={{
          width: "100%", height: "100%", objectFit: "cover",
          transform: `scale(${bgScale})`,
        }} />
      ) : (
        <AbsoluteFill style={{ background: "linear-gradient(135deg, #1a1a2e 0%, #16213e 100%)" }} />
      )}

      {/* Right side icon bar */}
      <div style={{
        position: "absolute", right: 12, bottom: 200,
        display: "flex", flexDirection: "column", alignItems: "center",
      }}>
        {/* Profile */}
        <div style={{
          width: 52, height: 52, borderRadius: "50%",
          border: "2px solid #fff", backgroundColor: "#555",
          marginBottom: 24, overflow: "hidden",
          display: "flex", alignItems: "center", justifyContent: "center",
        }}>
          <div style={{ fontSize: 28, lineHeight: 1 }}>👤</div>
        </div>
        <IconBtn emoji="♡" label="3.2만" size={36} />
        <IconBtn emoji="💬" label="1,842" size={32} />
        <IconBtn emoji="↗" label="공유" size={32} />
        <IconBtn emoji="🎵" label="원음" size={28} />
      </div>

      {/* Bottom left: username + subtitle */}
      <div style={{
        position: "absolute", bottom: 80, left: 16, right: 80,
        opacity: textOpacity,
      }}>
        <div style={{
          fontSize: 18, color: "#fff", fontWeight: 700,
          fontFamily: FONT, textShadow: SHADOW, marginBottom: 8,
        }}>
          @creator_official
        </div>
        <div style={{
          fontSize: subtitleFontSize ?? 42, color: "#fff", fontWeight: 400,
          fontFamily: FONT, textShadow: SHADOW, lineHeight: 1.35,
        }}>
          {text}
        </div>
      </div>

      {/* Bottom right: rotating disc */}
      <div style={{
        position: "absolute", bottom: 84, right: 12,
        width: 48, height: 48, borderRadius: "50%",
        background: "radial-gradient(circle, #333 30%, #111 70%)",
        border: "2px solid #444",
        transform: `rotate(${discRotation}deg)`,
        display: "flex", alignItems: "center", justifyContent: "center",
      }}>
        <div style={{
          width: 14, height: 14, borderRadius: "50%",
          backgroundColor: "#fff",
        }} />
      </div>

      {/* Bottom music marquee bar */}
      <div style={{
        position: "absolute", bottom: 44, left: 0, right: 0, height: 28,
        overflow: "hidden",
        display: "flex", alignItems: "center",
      }}>
        <div style={{
          position: "absolute", left: 0,
          transform: `translateX(${marqueeX}px)`,
          whiteSpace: "nowrap",
          fontSize: 14, color: "#fff", fontFamily: FONT, fontWeight: 500,
          textShadow: SHADOW,
        }}>
          ♪ 좋은 날 - IU&nbsp;&nbsp;&nbsp;&nbsp;♪ 좋은 날 - IU
        </div>
      </div>
    </AbsoluteFill>
  );
};
