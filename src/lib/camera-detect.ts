export type CameraPreset =
  | "ken-burns" | "zoom-in" | "zoom-out"
  | "pan-left" | "pan-right" | "tilt-up" | "tilt-down"
  | "cinematic" | "parallax" | "rotate"
  | "slow-zoom-in" | "slow-zoom-out"
  | "drift-left" | "drift-right"
  | "bounce" | "shake" | "flash-zoom"
  | "dolly-in" | "breathe" | "sway"
  | "none";

export const CAMERA_PRESETS: { id: CameraPreset; label: string }[] = [
  { id: "ken-burns", label: "켄번즈" },
  { id: "zoom-in", label: "줌인" },
  { id: "zoom-out", label: "줌아웃" },
  { id: "slow-zoom-in", label: "슬로우줌인" },
  { id: "slow-zoom-out", label: "슬로우줌아웃" },
  { id: "pan-left", label: "팬 좌" },
  { id: "pan-right", label: "팬 우" },
  { id: "drift-left", label: "드리프트 좌" },
  { id: "drift-right", label: "드리프트 우" },
  { id: "tilt-up", label: "틸트 업" },
  { id: "tilt-down", label: "틸트 다운" },
  { id: "cinematic", label: "시네마틱" },
  { id: "parallax", label: "패럴랙스" },
  { id: "rotate", label: "회전" },
  { id: "bounce", label: "바운스" },
  { id: "shake", label: "쉐이크" },
  { id: "flash-zoom", label: "플래시줌" },
  { id: "dolly-in", label: "돌리인" },
  { id: "breathe", label: "브리딩" },
  { id: "sway", label: "스웨이" },
  { id: "none", label: "없음" },
];

export function detectCameraPreset(prompt: string): CameraPreset {
  const p = prompt.toLowerCase();
  if (p.includes("클로즈업") || p.includes("close-up") || p.includes("close up") || p.includes("확대")) return "zoom-in";
  if (p.includes("와이드") || p.includes("wide") || p.includes("전체")) return "zoom-out";
  if (p.includes("슬로우줌인") || p.includes("slow zoom in") || p.includes("천천히 확대")) return "slow-zoom-in";
  if (p.includes("슬로우줌아웃") || p.includes("slow zoom out") || p.includes("천천히 축소")) return "slow-zoom-out";
  if (p.includes("드리프트 왼") || p.includes("drift left") || p.includes("드리프트 좌")) return "drift-left";
  if (p.includes("드리프트 오") || p.includes("drift right") || p.includes("드리프트 우")) return "drift-right";
  if (p.includes("팬 왼") || p.includes("pan left") || p.includes("왼쪽")) return "pan-left";
  if (p.includes("팬 오") || p.includes("pan right") || p.includes("오른쪽")) return "pan-right";
  if (p.includes("틸트 업") || p.includes("tilt up") || p.includes("위로")) return "tilt-up";
  if (p.includes("틸트 다") || p.includes("tilt down") || p.includes("아래로")) return "tilt-down";
  if (p.includes("시네마틱") || p.includes("cinematic") || p.includes("영화")) return "cinematic";
  if (p.includes("패럴랙스") || p.includes("parallax")) return "parallax";
  if (p.includes("회전") || p.includes("rotate")) return "rotate";
  if (p.includes("바운스") || p.includes("bounce") || p.includes("통통")) return "bounce";
  if (p.includes("쉐이크") || p.includes("shake") || p.includes("흔들")) return "shake";
  if (p.includes("플래시") || p.includes("flash")) return "flash-zoom";
  if (p.includes("돌리") || p.includes("dolly")) return "dolly-in";
  if (p.includes("브리딩") || p.includes("breathe") || p.includes("숨쉬")) return "breathe";
  if (p.includes("스웨이") || p.includes("sway") || p.includes("흔들림")) return "sway";
  if (p.includes("정적") || p.includes("static") || p.includes("고정")) return "none";
  return "ken-burns";
}
