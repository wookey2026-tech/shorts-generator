export type CameraPreset =
  | "ken-burns" | "zoom-in" | "zoom-out"
  | "pan-left" | "pan-right" | "tilt-up" | "tilt-down"
  | "cinematic" | "parallax" | "rotate" | "none";

export function detectCameraPreset(prompt: string): CameraPreset {
  const p = prompt.toLowerCase();
  if (p.includes("클로즈업") || p.includes("close-up") || p.includes("close up") || p.includes("확대")) return "zoom-in";
  if (p.includes("와이드") || p.includes("wide") || p.includes("전체")) return "zoom-out";
  if (p.includes("팬 왼") || p.includes("pan left") || p.includes("왼쪽")) return "pan-left";
  if (p.includes("팬 오") || p.includes("pan right") || p.includes("오른쪽")) return "pan-right";
  if (p.includes("틸트 업") || p.includes("tilt up") || p.includes("위로")) return "tilt-up";
  if (p.includes("틸트 다") || p.includes("tilt down") || p.includes("아래로")) return "tilt-down";
  if (p.includes("시네마틱") || p.includes("cinematic") || p.includes("영화")) return "cinematic";
  if (p.includes("패럴랙스") || p.includes("parallax")) return "parallax";
  if (p.includes("회전") || p.includes("rotate")) return "rotate";
  if (p.includes("정적") || p.includes("static") || p.includes("고정")) return "none";
  return "ken-burns";
}
