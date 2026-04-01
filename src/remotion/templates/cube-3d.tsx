import React, { useMemo } from "react";
import { ThreeCanvas } from "@remotion/three";
import { AbsoluteFill, interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";

const StarField: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const time = frame / fps;

  const stars = useMemo(() =>
    Array.from({ length: 200 }, (_, i) => ({
      x: (((i * 73 + 17) % 1000) / 1000 - 0.5) * 60,
      y: (((i * 47 + 31) % 1000) / 1000 - 0.5) * 40,
      z: ((i * 91 + 53) % 1000) / 1000 * 30,
      size: 0.015 + ((i * 37) % 100) / 100 * 0.05,
      twinkleSpeed: 1 + ((i * 61) % 100) / 100 * 3,
      twinkleOffset: ((i * 29) % 100) / 100 * Math.PI * 2,
    })), []);

  return (
    <group>
      {stars.map((star, i) => {
        const z = ((star.z - time * 2) % 30 + 30) % 30;
        const scale = 1 - z / 30;
        const twinkle = 0.5 + Math.sin(time * star.twinkleSpeed + star.twinkleOffset) * 0.5;
        return (
          <mesh key={i} position={[star.x * scale, star.y * scale, -z]}>
            <sphereGeometry args={[star.size * scale, 6, 6]} />
            <meshBasicMaterial color="#FFFFFF" transparent opacity={scale * twinkle * 0.7} />
          </mesh>
        );
      })}
    </group>
  );
};

const Cube: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps, durationInFrames } = useVideoConfig();
  const rotY = interpolate(frame, [0, durationInFrames], [0, Math.PI * 2]);
  const rotX = interpolate(frame, [0, durationInFrames], [0.3, 0.8]);
  const s = spring({ frame, fps, config: { damping: 200, mass: 3 } });
  const colors = ["#6366f1", "#ec4899", "#f59e0b", "#10b981", "#3b82f6", "#8b5cf6"];

  return (
    <group rotation={[rotX, rotY, 0]} scale={s}>
      <mesh>
        <boxGeometry args={[1.5, 1.5, 1.5]} />
        <meshStandardMaterial color={colors[0]} metalness={0.3} roughness={0.4} />
      </mesh>
    </group>
  );
};

const Ring: React.FC = () => {
  const frame = useCurrentFrame();
  const { durationInFrames } = useVideoConfig();
  const rot = interpolate(frame, [0, durationInFrames], [0, -Math.PI * 2]);
  return (
    <mesh rotation={[Math.PI / 2, rot, 0]}>
      <torusGeometry args={[2, 0.05, 8, 64]} />
      <meshStandardMaterial color="#feca57" emissive="#feca57" emissiveIntensity={0.3} />
    </mesh>
  );
};

export const SlideCube3D: React.FC<{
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
  const textOpacity = interpolate(frame, [10, 25], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });

  return (
    <AbsoluteFill style={{ backgroundColor: "#0a0a1a" }}>
      <ThreeCanvas width={width} height={height} camera={{ fov: 30, position: [0, 0, 12] }}>
        <ambientLight intensity={0.4} />
        <directionalLight position={[5, 5, 5]} intensity={1.2} />
        <pointLight position={[-5, -5, 5]} intensity={0.5} color="#6366f1" />
        <StarField />
        <Cube />
        <Ring />
      </ThreeCanvas>
      <div style={{
        position: "absolute", bottom: 120, left: 50, right: 50,
        textAlign: "center" as const, opacity: textOpacity,
      }}>
        <div style={{
          fontSize: 56, fontWeight: 900, fontFamily: "'Pretendard Variable', 'Pretendard', sans-serif",
          color: "#fff", lineHeight: 1.3, wordBreak: "keep-all" as const,
          textShadow: "0 2px 20px rgba(99,102,241,0.6), 0 4px 40px rgba(0,0,0,0.8)",
        }}>{text}</div>
      </div>
    </AbsoluteFill>
  );
};
