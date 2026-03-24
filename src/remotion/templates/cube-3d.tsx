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

const CUBE_SIZE = 280;

const FACES: { transform: string }[] = [
  { transform: `rotateY(0deg) translateZ(${CUBE_SIZE}px)` },
  { transform: `rotateY(180deg) translateZ(${CUBE_SIZE}px)` },
  { transform: `rotateY(90deg) translateZ(${CUBE_SIZE}px)` },
  { transform: `rotateY(-90deg) translateZ(${CUBE_SIZE}px)` },
  { transform: `rotateX(90deg) translateZ(${CUBE_SIZE}px)` },
  { transform: `rotateX(-90deg) translateZ(${CUBE_SIZE}px)` },
];

export const SlideCube3D: React.FC<{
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
  const { durationInFrames } = useVideoConfig();

  const rotY = interpolate(frame, [0, durationInFrames], [0, 360], {
    extrapolateRight: "clamp",
  });
  const rotX = interpolate(frame, [0, durationInFrames], [-15, 25], {
    extrapolateRight: "clamp",
  });

  const faceBase: React.CSSProperties = useMemo(
    () => ({
      position: "absolute" as const,
      width: CUBE_SIZE * 2,
      height: CUBE_SIZE * 2,
      overflow: "hidden",
      backfaceVisibility: "visible" as const,
      border: "2px solid rgba(255,255,255,0.12)",
    }),
    [],
  );

  const glowIntensity = 10 + Math.sin(frame * 0.08) * 8;

  return (
    <AbsoluteFill style={{ backgroundColor: "#0a0a1a", overflow: "hidden" }}>
      {/* Ambient background */}
      <AbsoluteFill
        style={{
          background:
            "radial-gradient(ellipse at 50% 40%, rgba(60,20,120,0.3) 0%, transparent 70%)",
        }}
      />

      {/* Grid lines for depth */}
      <AbsoluteFill
        style={{
          backgroundImage:
            "linear-gradient(rgba(100,50,200,0.05) 1px, transparent 1px), linear-gradient(90deg, rgba(100,50,200,0.05) 1px, transparent 1px)",
          backgroundSize: "60px 60px",
        }}
      />

      {/* 3D Cube */}
      <div
        style={{
          position: "absolute",
          top: "35%",
          left: "50%",
          transform: "translate(-50%, -50%)",
          perspective: 1200,
        }}
      >
        <div
          style={{
            width: CUBE_SIZE * 2,
            height: CUBE_SIZE * 2,
            transformStyle: "preserve-3d",
            transform: `rotateX(${rotX}deg) rotateY(${rotY}deg)`,
          }}
        >
          {FACES.map((face, i) => (
            <div key={i} style={{ ...faceBase, transform: face.transform }}>
              {imageUrl ? (
                <Img
                  src={imageUrl}
                  style={{
                    width: "100%",
                    height: "100%",
                    objectFit: "cover",
                    filter: "brightness(0.85) saturate(1.1)",
                  }}
                />
              ) : (
                <div
                  style={{
                    width: "100%",
                    height: "100%",
                    background: `linear-gradient(135deg, hsl(${i * 60}, 70%, 20%), hsl(${i * 60 + 30}, 70%, 10%))`,
                  }}
                />
              )}
            </div>
          ))}
        </div>
      </div>

      {/* Cube glow */}
      <div
        style={{
          position: "absolute",
          top: "35%",
          left: "50%",
          transform: "translate(-50%, -50%)",
          width: CUBE_SIZE * 3,
          height: CUBE_SIZE * 3,
          borderRadius: "50%",
          background: `radial-gradient(circle, rgba(100,50,200,${glowIntensity / 100}) 0%, transparent 70%)`,
          pointerEvents: "none",
        }}
      />

      {/* Reflection line */}
      <div
        style={{
          position: "absolute",
          top: "62%",
          left: "15%",
          right: "15%",
          height: 1,
          background:
            "linear-gradient(90deg, transparent, rgba(255,255,255,0.15), transparent)",
        }}
      />

      <SubtitleRenderer
        text={text}
        style={subtitleStyle as SubtitleStyle}
        fontSize={subtitleFontSize || 60}
        color={subtitleColor || "#ffffff"}
        position={subtitlePosition || "bottom"}
        strokeWidth={16}
        delaySec={subtitleDelay}
        rotation={subtitleRotation}
        pixelY={subtitlePixelY}
      />
    </AbsoluteFill>
  );
};
