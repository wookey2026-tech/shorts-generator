import React, { useMemo } from "react";
import { ThreeCanvas } from "@remotion/three";
import { AbsoluteFill, interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";

const EnergyRings: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const time = frame / fps;
  const scale = interpolate(frame, [0, 20], [0, 1], { extrapolateRight: "clamp" });

  return (
    <group scale={scale}>
      {[0, 1, 2].map((i) => (
        <group key={i} rotation={[Math.PI / 4 * i, time * (i + 1) * 0.3, 0]}>
          <mesh>
            <torusGeometry args={[3.5 + i * 0.4, 0.02, 16, 100]} />
            <meshBasicMaterial color="#00D4FF" transparent opacity={0.4 - i * 0.1} />
          </mesh>
        </group>
      ))}
    </group>
  );
};

const Particles: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps, durationInFrames } = useVideoConfig();

  const colors = ["#ff6b6b", "#feca57", "#48dbfb", "#ff9ff3", "#6366f1", "#10b981"];

  const pts = useMemo(() => Array.from({ length: 150 }).map((_, i) => ({
    tx: ((i % 12) - 6) * 0.4,
    ty: (Math.floor(i / 12) - 6) * -0.4,
    sx: ((i * 73 + 17) % 200 - 100) / 8,
    sy: ((i * 47 + 31) % 200 - 100) / 8,
    sz: ((i * 91 + 53) % 100 - 50) / 8,
    color: colors[i % colors.length],
  })), []);

  const progress = spring({ frame, fps, config: { damping: 25, stiffness: 35, mass: 2 } });
  const disperse = interpolate(frame, [durationInFrames - 15, durationInFrames], [0, 1], {
    extrapolateLeft: "clamp", extrapolateRight: "clamp",
  });

  return (
    <>
      {pts.map((p, i) => {
        const eff = Math.max(0, progress - disperse);
        const x = p.sx + (p.tx - p.sx) * eff;
        const y = p.sy + (p.ty - p.sy) * eff;
        const z = p.sz * (1 - eff);
        const float = Math.sin(frame * 0.04 + i * 0.2) * 0.08 * (1 - eff);

        return (
          <mesh key={i} position={[x, y + float, z]}>
            <sphereGeometry args={[0.1, 8, 8]} />
            <meshStandardMaterial color={p.color} emissive={p.color} emissiveIntensity={0.4} />
          </mesh>
        );
      })}
    </>
  );
};

export const SlideParticleText: React.FC<{
  imageUrl: string; videoUrl?: string; text: string; subtitleStyle: string;
  prompt?: string; subtitleFontSize?: number; subtitleColor?: string;
  subtitlePosition?: "bottom" | "center" | "top"; slideIndex?: number;
  subtitleDelay?: number; subtitleRotation?: number; subtitlePixelY?: number | null;
  subtitlePixelX?: number | null;
  subtitleEditMode?: boolean;
  onSubtitleMove?: (x: number, y: number) => void;
  onSubtitleResize?: (fontSize: number) => void;
}> = ({ text, subtitleEditMode, onSubtitleMove, onSubtitleResize }) => {
  const { width, height } = useVideoConfig();
  const frame = useCurrentFrame();
  const textOpacity = interpolate(frame, [15, 30], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });

  return (
    <AbsoluteFill style={{ backgroundColor: "#0a0a14" }}>
      <ThreeCanvas width={width} height={height} camera={{ fov: 30, position: [0, 0, 18] }}>
        <ambientLight intensity={0.3} />
        <pointLight position={[5, 5, 5]} intensity={1} color="#ff6b6b" />
        <pointLight position={[-5, -5, 5]} intensity={0.8} color="#48dbfb" />
        <EnergyRings />
        <Particles />
      </ThreeCanvas>
      <div style={{
        position: "absolute", bottom: 120, left: 50, right: 50,
        textAlign: "center" as const, opacity: textOpacity,
      }}>
        <div style={{
          fontSize: 56, fontWeight: 900, fontFamily: "'Pretendard Variable', 'Pretendard', sans-serif",
          color: "#fff", lineHeight: 1.3, wordBreak: "keep-all" as const,
          textShadow: "0 0 15px rgba(255,107,107,0.5), 0 0 30px rgba(72,219,251,0.3)",
        }}>
          {text}
        </div>
      </div>
    </AbsoluteFill>
  );
};
