import React, { useMemo, useEffect } from "react";
import { ThreeCanvas } from "@remotion/three";
import { useThree } from "@react-three/fiber";
import { AbsoluteFill, interpolate, useCurrentFrame, useVideoConfig } from "remotion";

const StarField: React.FC = () => {
  const frame = useCurrentFrame();
  const stars = useMemo(() => Array.from({ length: 300 }).map((_, i) => ({
    x: ((i * 73 + 17) % 400 - 200) / 10,
    y: ((i * 47 + 31) % 400 - 200) / 10,
    z: ((i * 91 + 53) % 200 - 100) / 5,
    size: 0.02 + ((i * 37) % 5) * 0.008,
    twinkleSpeed: 0.08 + ((i * 13) % 7) / 100,
    twinkleOffset: (i * 41) % 60,
  })), []);

  return (
    <>
      {stars.map((s, i) => {
        const opacity = 0.6 + Math.sin((frame + s.twinkleOffset) * s.twinkleSpeed) * 0.4;
        return (
          <mesh key={i} position={[s.x, s.y, s.z]}>
            <sphereGeometry args={[s.size, 4, 4]} />
            <meshBasicMaterial color="#fff" transparent opacity={opacity} />
          </mesh>
        );
      })}
    </>
  );
};

const CrawlPlane: React.FC = () => {
  const frame = useCurrentFrame();
  const { durationInFrames } = useVideoConfig();
  const camera = useThree((s) => s.camera);

  useEffect(() => {
    camera.position.set(0, 3, 6);
    camera.lookAt(0, 0, -8);
  }, [camera]);

  const yPos = interpolate(frame, [0, durationInFrames], [-6, 14]);
  const opacity = interpolate(frame, [0, 10, durationInFrames - 10, durationInFrames], [0, 1, 1, 0], {
    extrapolateLeft: "clamp", extrapolateRight: "clamp",
  });

  return (
    <group rotation={[-1.0, 0, 0]} position={[0, yPos, -5]}>
      <mesh>
        <planeGeometry args={[12, 8]} />
        <meshBasicMaterial color="#ffd700" transparent opacity={opacity * 0.15} />
      </mesh>
    </group>
  );
};

export const SlideStarwarsCrawl: React.FC<{
  imageUrl: string; videoUrl?: string; text: string; subtitleStyle: string;
  prompt?: string; subtitleFontSize?: number; subtitleColor?: string;
  subtitlePosition?: "bottom" | "center" | "top"; slideIndex?: number;
  subtitleDelay?: number; subtitleRotation?: number; subtitlePixelY?: number | null;
  subtitlePixelX?: number | null;
  subtitleEditMode?: boolean;
  onSubtitleMove?: (x: number, y: number) => void;
  onSubtitleResize?: (fontSize: number) => void;
}> = ({ text, subtitleEditMode, onSubtitleMove, onSubtitleResize }) => {
  const { width, height, durationInFrames } = useVideoConfig();
  const frame = useCurrentFrame();
  const textY = interpolate(frame, [0, durationInFrames], [120, -30]);
  const textOpacity = interpolate(frame, [0, 15, durationInFrames - 10, durationInFrames], [0, 1, 1, 0], {
    extrapolateLeft: "clamp", extrapolateRight: "clamp",
  });

  return (
    <AbsoluteFill style={{ backgroundColor: "#000" }}>
      <ThreeCanvas width={width} height={height} camera={{ fov: 60 }}>
        <StarField />
        <CrawlPlane />
      </ThreeCanvas>
      {/* CSS perspective crawl text overlay */}
      <div style={{
        position: "absolute", inset: 0,
        perspective: 300, perspectiveOrigin: "50% 100%",
        overflow: "hidden",
      }}>
        <div style={{
          position: "absolute", left: 80, right: 80,
          top: `${textY}%`,
          transform: "rotateX(25deg)",
          transformOrigin: "50% 100%",
          opacity: textOpacity,
        }}>
          <div style={{
            fontSize: 64, fontWeight: 900, fontFamily: "'Pretendard Variable', 'Pretendard', sans-serif",
            color: "#ffd700", textAlign: "center" as const, lineHeight: 1.6,
            wordBreak: "keep-all" as const,
            textShadow: "0 0 20px rgba(255,215,0,0.4)",
          }}>
            {text}
          </div>
        </div>
      </div>
    </AbsoluteFill>
  );
};
