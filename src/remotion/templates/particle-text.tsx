import React, { useMemo } from "react";
import { ThreeCanvas } from "@remotion/three";
import { AbsoluteFill, interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";

type Pt = { tx: number; ty: number; sx: number; sy: number; sz: number; color: string };

const Particles: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps, durationInFrames } = useVideoConfig();

  const pts: Pt[] = useMemo(() => {
    const colors = ["#ff6b6b", "#feca57", "#48dbfb", "#ff9ff3", "#6366f1", "#10b981"];
    const arr: Pt[] = [];
    for (let i = 0; i < 180; i++) {
      arr.push({
        tx: ((i % 15) - 7) * 0.55,
        ty: (Math.floor(i / 15) - 6) * -0.55,
        sx: ((i * 73 + 17) % 200 - 100) / 8,
        sy: ((i * 47 + 31) % 200 - 100) / 8,
        sz: ((i * 91 + 53) % 100 - 50) / 8,
        color: colors[i % colors.length],
      });
    }
    return arr;
  }, []);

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
            <sphereGeometry args={[0.13, 8, 8]} />
            <meshStandardMaterial color={p.color} emissive={p.color} emissiveIntensity={0.4} />
          </mesh>
        );
      })}
    </>
  );
};

export const SlideParticleText: React.FC<{
  imageUrl: string; text: string; subtitleStyle: string;
  prompt?: string; subtitleFontSize?: number; subtitleColor?: string;
  subtitlePosition?: "bottom" | "center" | "top"; slideIndex?: number;
  subtitleDelay?: number; subtitleRotation?: number; subtitlePixelY?: number | null;
}> = ({ text }) => {
  const { width, height } = useVideoConfig();
  const frame = useCurrentFrame();
  const textOpacity = interpolate(frame, [15, 30], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });

  return (
    <AbsoluteFill style={{ backgroundColor: "#0a0a14" }}>
      <ThreeCanvas width={width} height={height} camera={{ fov: 50, position: [0, 0, 14] }} style={{ backgroundColor: "#0a0a14" }}>
        <ambientLight intensity={0.3} />
        <pointLight position={[5, 5, 5]} intensity={1} color="#ff6b6b" />
        <pointLight position={[-5, -5, 5]} intensity={0.8} color="#48dbfb" />
        <Particles />
      </ThreeCanvas>
      <div style={{
        position: "absolute", bottom: 100, left: 50, right: 50,
        textAlign: "center" as const, opacity: textOpacity,
      }}>
        <div style={{
          fontSize: 56, fontWeight: 900, fontFamily: "'Black Han Sans', sans-serif",
          color: "#fff", lineHeight: 1.3, wordBreak: "keep-all" as const,
          textShadow: "0 0 15px rgba(255,107,107,0.5), 0 0 30px rgba(72,219,251,0.3)",
        }}>
          {text}
        </div>
      </div>
    </AbsoluteFill>
  );
};
