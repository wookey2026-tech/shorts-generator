import React, { useMemo } from "react";
import {
  AbsoluteFill,
  Img,
  interpolate,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";
import { SubtitleRenderer } from "../subtitles/SubtitleRenderer";
import type { SubtitleStyle } from "../types";

const PARTICLE_COUNT = 350;

export const SlideParticleText: React.FC<{
  imageUrl: string;
  text: string;
  subtitleStyle: string;
  prompt?: string;
  subtitleFontSize?: number;
  subtitleColor?: string;
  subtitlePosition?: "bottom" | "center" | "top";
  slideIndex?: number;
  subtitleDelay?: number;
  subtitleRotation?: number;
  subtitlePixelY?: number | null;
}> = ({
  imageUrl,
  text,
  subtitleStyle,
  subtitleFontSize,
  subtitleColor,
  subtitlePosition,
  slideIndex,
  subtitleDelay,
  subtitleRotation,
  subtitlePixelY,
}) => {
  const frame = useCurrentFrame();
  const { durationInFrames, fps } = useVideoConfig();
  const pos = subtitlePosition || "bottom";

  const particles = useMemo(() => {
    const result: {
      startX: number;
      startY: number;
      targetX: number;
      targetY: number;
      size: number;
      hue: number;
      delay: number;
    }[] = [];

    for (let i = 0; i < PARTICLE_COUNT; i++) {
      const rx1 = ((i * 7919 + 1337) % 10000) / 10000;
      const ry1 = ((i * 6271 + 4219) % 10000) / 10000;
      const rx2 = ((i * 3571 + 9103) % 10000) / 10000;
      const ry2 = ((i * 2897 + 7541) % 10000) / 10000;

      const isCenter = i < PARTICLE_COUNT * 0.7;

      let targetY: number;
      if (isCenter) {
        targetY =
          pos === "top"
            ? 150 + ry2 * 250
            : pos === "center"
              ? 800 + ry2 * 320
              : 1450 + ry2 * 300;
      } else {
        targetY = ry1 * 1920 + (ry2 - 0.5) * 200;
      }

      result.push({
        startX: rx1 * 1080,
        startY: ry1 * 1920,
        targetX: isCenter
          ? 100 + rx2 * 880
          : rx1 * 1080 + (rx2 - 0.5) * 200,
        targetY,
        size: 2 + (i % 5),
        hue: (i * 137) % 360,
        delay: ((i * 41) % 30) / 30,
      });
    }
    return result;
  }, [pos]);

  const textOpacity = interpolate(
    frame,
    [fps * 0.8, fps * 1.5],
    [0, 1],
    { extrapolateLeft: "clamp", extrapolateRight: "clamp" },
  );

  return (
    <AbsoluteFill style={{ backgroundColor: "#0a0015", overflow: "hidden" }}>
      {/* Background image */}
      {imageUrl && (
        <Img
          src={imageUrl}
          style={{
            width: "100%",
            height: "100%",
            objectFit: "cover",
            opacity: 0.08,
            filter: "brightness(0.2) saturate(0.3)",
          }}
        />
      )}

      {/* Ambient glow */}
      <AbsoluteFill
        style={{
          background:
            "radial-gradient(ellipse at 50% 60%, rgba(80,0,160,0.2) 0%, transparent 60%)",
        }}
      />

      {/* Particles */}
      {particles.map((p, i) => {
        const delayFrames = p.delay * fps * 0.5;
        const convergeDur = durationInFrames * 0.5;

        const progress = interpolate(
          frame,
          [delayFrames, delayFrames + convergeDur],
          [0, 1],
          { extrapolateLeft: "clamp", extrapolateRight: "clamp" },
        );

        const eased = 1 - Math.pow(1 - progress, 3);
        const x = p.startX + (p.targetX - p.startX) * eased;
        const y = p.startY + (p.targetY - p.startY) * eased;

        const floatX =
          progress > 0.8 ? Math.sin((frame + i * 7) * 0.03) * 3 : 0;
        const floatY =
          progress > 0.8 ? Math.cos((frame + i * 11) * 0.025) * 3 : 0;

        const opacity = interpolate(
          progress,
          [0, 0.2, 0.8, 1],
          [0.2, 0.9, 1, 0.85],
        );
        const glow = p.size * (1 + progress);

        return (
          <div
            key={i}
            style={{
              position: "absolute",
              left: x + floatX,
              top: y + floatY,
              width: p.size,
              height: p.size,
              borderRadius: "50%",
              backgroundColor: `hsl(${p.hue}, 80%, 60%)`,
              opacity,
              boxShadow: `0 0 ${glow}px hsl(${p.hue}, 90%, 50%), 0 0 ${glow * 2}px hsl(${p.hue}, 80%, 40%)`,
            }}
          />
        );
      })}

      {/* Text overlay with delayed fade-in */}
      <AbsoluteFill style={{ opacity: textOpacity }}>
        <SubtitleRenderer
          text={text}
          style={subtitleStyle as SubtitleStyle}
          fontSize={subtitleFontSize || 64}
          color={subtitleColor || "#ffffff"}
          position={pos}
          strokeWidth={16}
          delaySec={subtitleDelay}
          rotation={subtitleRotation}
          pixelY={subtitlePixelY}
        />
      </AbsoluteFill>
    </AbsoluteFill>
  );
};
