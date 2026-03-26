import React from "react";
import { AbsoluteFill, useCurrentFrame, useVideoConfig, interpolate } from "remotion";
import type { EffectId } from "../types";

type Props = {
  effectId: EffectId;
  children: React.ReactNode;
};

export const EffectRenderer: React.FC<Props> = ({ effectId, children }) => {
  const frame = useCurrentFrame();
  const { durationInFrames } = useVideoConfig();
  const t = frame / durationInFrames;

  if (effectId === "none") {
    return <>{children}</>;
  }

  switch (effectId) {
    case "blur": {
      const blurAmount = interpolate(
        frame,
        [0, durationInFrames * 0.2, durationInFrames * 0.8, durationInFrames],
        [0, 4, 4, 0],
        { extrapolateLeft: "clamp", extrapolateRight: "clamp" },
      );
      return (
        <AbsoluteFill style={{ filter: `blur(${blurAmount}px)` }}>
          {children}
        </AbsoluteFill>
      );
    }

    case "dreamy": {
      return (
        <AbsoluteFill
          style={{ filter: "blur(3px) brightness(1.3) saturate(1.6)" }}
        >
          {children}
        </AbsoluteFill>
      );
    }

    case "grayscale": {
      const gs = interpolate(
        frame,
        [0, durationInFrames * 0.3, durationInFrames * 0.7, durationInFrames],
        [0, 1, 1, 0],
        { extrapolateLeft: "clamp", extrapolateRight: "clamp" },
      );
      return (
        <AbsoluteFill style={{ filter: `grayscale(${gs})` }}>
          {children}
        </AbsoluteFill>
      );
    }

    case "sepia": {
      return (
        <AbsoluteFill style={{ filter: "sepia(0.8) contrast(1.1)" }}>
          {children}
        </AbsoluteFill>
      );
    }

    case "flash-key": {
      const brightness = interpolate(
        frame,
        [
          0,
          durationInFrames * 0.4,
          durationInFrames * 0.5,
          durationInFrames * 0.6,
          durationInFrames,
        ],
        [1, 1, 6, 1, 1],
        { extrapolateLeft: "clamp", extrapolateRight: "clamp" },
      );
      return (
        <AbsoluteFill style={{ filter: `brightness(${brightness})` }}>
          {children}
        </AbsoluteFill>
      );
    }

    case "zoom-blur": {
      const zoomBlur = interpolate(t, [0, 0.5, 1], [0, 3, 0]);
      const zoomScale = interpolate(t, [0, 0.5, 1], [1, 1.08, 1]);
      return (
        <AbsoluteFill
          style={{
            filter: `blur(${zoomBlur}px)`,
            transform: `scale(${zoomScale})`,
          }}
        >
          {children}
        </AbsoluteFill>
      );
    }

    case "y2k": {
      const hue = interpolate(t, [0, 1], [0, 360]);
      return (
        <AbsoluteFill
          style={{ filter: `saturate(2) hue-rotate(${hue}deg)` }}
        >
          {children}
        </AbsoluteFill>
      );
    }

    case "pink-alert": {
      const pulse = Math.sin(t * Math.PI * 6) * 0.5 + 0.5;
      const hueVal = interpolate(pulse, [0, 1], [300, 340]);
      return (
        <AbsoluteFill
          style={{ filter: `hue-rotate(${hueVal}deg) saturate(1.4)` }}
        >
          {children}
        </AbsoluteFill>
      );
    }

    case "rgb-glitch": {
      const shiftX = Math.sin(frame * 0.3) * 6;
      const shiftY = Math.cos(frame * 0.4) * 4;
      return (
        <AbsoluteFill>
          {/* Red layer */}
          <AbsoluteFill
            style={{
              transform: `translate(${shiftX}px, ${shiftY}px)`,
              filter: "url('data:image/svg+xml,<svg xmlns=\"http://www.w3.org/2000/svg\"><filter id=\"r\"><feColorMatrix values=\"1 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 1 0\"/></filter></svg>#r')",
              mixBlendMode: "screen",
              opacity: 0.8,
            }}
          >
            {children}
          </AbsoluteFill>
          {/* Green layer (base) */}
          <AbsoluteFill
            style={{
              filter: "url('data:image/svg+xml,<svg xmlns=\"http://www.w3.org/2000/svg\"><filter id=\"g\"><feColorMatrix values=\"0 0 0 0 0 0 1 0 0 0 0 0 0 0 0 0 0 0 1 0\"/></filter></svg>#g')",
              mixBlendMode: "screen",
              opacity: 0.8,
            }}
          >
            {children}
          </AbsoluteFill>
          {/* Blue layer */}
          <AbsoluteFill
            style={{
              transform: `translate(${-shiftX}px, ${-shiftY}px)`,
              filter: "url('data:image/svg+xml,<svg xmlns=\"http://www.w3.org/2000/svg\"><filter id=\"b\"><feColorMatrix values=\"0 0 0 0 0 0 0 0 0 0 0 0 1 0 0 0 0 0 1 0\"/></filter></svg>#b')",
              mixBlendMode: "screen",
              opacity: 0.8,
            }}
          >
            {children}
          </AbsoluteFill>
        </AbsoluteFill>
      );
    }

    case "chromatic-aberration": {
      const offset = interpolate(
        Math.sin(t * Math.PI * 2),
        [-1, 1],
        [2, 6],
      );
      return (
        <AbsoluteFill>
          {/* Red offset */}
          <AbsoluteFill
            style={{
              transform: `translateX(${-offset}px)`,
              filter: "url('data:image/svg+xml,<svg xmlns=\"http://www.w3.org/2000/svg\"><filter id=\"r\"><feColorMatrix values=\"1 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 1 0\"/></filter></svg>#r')",
              mixBlendMode: "screen",
              opacity: 0.7,
            }}
          >
            {children}
          </AbsoluteFill>
          {/* Base (green channel) */}
          <AbsoluteFill style={{ mixBlendMode: "screen", opacity: 0.7 }}>
            {children}
          </AbsoluteFill>
          {/* Blue offset */}
          <AbsoluteFill
            style={{
              transform: `translateX(${offset}px)`,
              filter: "url('data:image/svg+xml,<svg xmlns=\"http://www.w3.org/2000/svg\"><filter id=\"b\"><feColorMatrix values=\"0 0 0 0 0 0 0 0 0 0 0 0 1 0 0 0 0 0 1 0\"/></filter></svg>#b')",
              mixBlendMode: "screen",
              opacity: 0.7,
            }}
          >
            {children}
          </AbsoluteFill>
        </AbsoluteFill>
      );
    }

    case "vignette": {
      return (
        <AbsoluteFill>
          {children}
          <AbsoluteFill
            style={{
              background:
                "radial-gradient(ellipse at center, transparent 40%, rgba(0,0,0,0.6) 100%)",
              pointerEvents: "none",
            }}
          />
        </AbsoluteFill>
      );
    }

    case "scanlines": {
      return (
        <AbsoluteFill>
          {children}
          <AbsoluteFill
            style={{
              background:
                "repeating-linear-gradient(0deg, transparent, transparent 2px, rgba(0,0,0,0.15) 2px, rgba(0,0,0,0.15) 4px)",
              pointerEvents: "none",
            }}
          />
        </AbsoluteFill>
      );
    }

    case "film-grain": {
      const grainOpacity = interpolate(
        Math.sin(frame * 1.7),
        [-1, 1],
        [0.03, 0.12],
      );
      // Deterministic grain pattern using frame-based SVG noise seed
      const seed = frame % 100;
      return (
        <AbsoluteFill>
          {children}
          <AbsoluteFill
            style={{
              opacity: grainOpacity,
              pointerEvents: "none",
              backgroundImage: `url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='300' height='300'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.8' numOctaves='4' seed='${seed}'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)'/%3E%3C/svg%3E")`,
              backgroundSize: "300px 300px",
            }}
          />
        </AbsoluteFill>
      );
    }

    case "cross-split": {
      const insetVal = interpolate(t, [0, 0.3, 0.7, 1], [0, 10, 10, 0], {
        extrapolateLeft: "clamp",
        extrapolateRight: "clamp",
      });
      const quadrants = [
        `inset(0% ${50 + insetVal}% ${50 + insetVal}% 0%)`,
        `inset(0% 0% ${50 + insetVal}% ${50 + insetVal}%)`,
        `inset(${50 + insetVal}% ${50 + insetVal}% 0% 0%)`,
        `inset(${50 + insetVal}% 0% 0% ${50 + insetVal}%)`,
      ];
      return (
        <AbsoluteFill>
          {quadrants.map((clip, i) => (
            <AbsoluteFill key={i} style={{ clipPath: clip }}>
              {children}
            </AbsoluteFill>
          ))}
        </AbsoluteFill>
      );
    }

    case "nine-split": {
      const cellScale = interpolate(t, [0, 0.3, 0.7, 1], [1, 0.9, 0.9, 1], {
        extrapolateLeft: "clamp",
        extrapolateRight: "clamp",
      });
      const cells = Array.from({ length: 9 });
      return (
        <AbsoluteFill
          style={{
            display: "grid",
            gridTemplateColumns: "1fr 1fr 1fr",
            gridTemplateRows: "1fr 1fr 1fr",
            overflow: "hidden",
          }}
        >
          {cells.map((_, i) => (
            <div
              key={i}
              style={{
                overflow: "hidden",
                position: "relative",
                transform: `scale(${cellScale})`,
              }}
            >
              <div
                style={{
                  position: "absolute",
                  width: "300%",
                  height: "300%",
                  left: `${-(i % 3) * 100}%`,
                  top: `${-Math.floor(i / 3) * 100}%`,
                }}
              >
                {children}
              </div>
            </div>
          ))}
        </AbsoluteFill>
      );
    }

    case "mirror": {
      return (
        <AbsoluteFill style={{ transform: "scaleX(-1)" }}>
          {children}
        </AbsoluteFill>
      );
    }

    case "shake": {
      // Deterministic shake using sin/cos with frame
      const shakeX =
        Math.sin(frame * 1.1) * 8 + Math.sin(frame * 2.3) * 4;
      const shakeY =
        Math.cos(frame * 1.3) * 6 + Math.cos(frame * 2.7) * 3;
      const intensity = interpolate(
        t,
        [0, 0.1, 0.9, 1],
        [0, 1, 1, 0],
        { extrapolateLeft: "clamp", extrapolateRight: "clamp" },
      );
      return (
        <AbsoluteFill
          style={{
            transform: `translate(${shakeX * intensity}px, ${shakeY * intensity}px)`,
          }}
        >
          {children}
        </AbsoluteFill>
      );
    }

    case "invert-flash": {
      const invertVal = interpolate(
        frame,
        [0, durationInFrames * 0.3, durationInFrames * 0.5, durationInFrames * 0.7, durationInFrames],
        [0, 0, 1, 0, 0],
        { extrapolateLeft: "clamp", extrapolateRight: "clamp" },
      );
      return (
        <AbsoluteFill style={{ filter: `invert(${invertVal})` }}>
          {children}
        </AbsoluteFill>
      );
    }

    case "pulse-glitch": {
      const pulsePhase = Math.sin(t * Math.PI * 4);
      const blurVal = interpolate(pulsePhase, [-1, 1], [0, 4]);
      const contrastVal = interpolate(pulsePhase, [-1, 1], [1, 2.5]);
      const hueRotate = interpolate(t, [0, 1], [0, 180]);
      return (
        <AbsoluteFill
          style={{
            filter: `blur(${blurVal}px) contrast(${contrastVal}) hue-rotate(${hueRotate}deg)`,
          }}
        >
          {children}
        </AbsoluteFill>
      );
    }

    case "light-leak": {
      const moveX = interpolate(t, [0, 1], [-30, 30]);
      const leakOpacity = interpolate(
        Math.sin(t * Math.PI),
        [0, 1],
        [0.1, 0.5],
      );
      return (
        <AbsoluteFill>
          {children}
          <AbsoluteFill
            style={{
              background: `linear-gradient(${120 + moveX}deg, rgba(255,180,50,0.6) 0%, rgba(255,100,100,0.4) 40%, transparent 70%)`,
              mixBlendMode: "screen",
              opacity: leakOpacity,
              transform: `translateX(${moveX}px)`,
              pointerEvents: "none",
            }}
          />
        </AbsoluteFill>
      );
    }

    default:
      return <>{children}</>;
  }
};
