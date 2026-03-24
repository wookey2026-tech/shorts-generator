"use client";

import React, { useState, useCallback, useMemo } from "react";
import dynamic from "next/dynamic";
import type { TemplateId, SubtitleStyle, TransitionId } from "@/remotion/types";
import { detectCameraPreset, CAMERA_PRESETS } from "@/lib/camera-detect";
import type { CameraPreset } from "@/lib/camera-detect";

const VideoPreview = dynamic(() => import("./VideoPreview"), { ssr: false });

type SlideInput = {
  image: File | null;
  imagePreview: string;
  prompt: string;
  subtitle: string;
  durationSec: number;
  ttsUrl: string;
  cameraPreset: CameraPreset | "auto";
};

const TEMPLATES: { id: TemplateId; name: string; desc: string; color: string }[] = [
  { id: "capcut-bold", name: "CapCut Bold", desc: "굵은 자막 + 줌", color: "from-pink-500 to-rose-500" },
  { id: "canva-clean", name: "Canva Clean", desc: "미니멀 깔끔", color: "from-indigo-500 to-purple-500" },
  { id: "news-flash", name: "News Flash", desc: "뉴스 속보", color: "from-red-500 to-orange-500" },
  { id: "cinematic", name: "Cinematic", desc: "영화풍 레터박스", color: "from-gray-600 to-gray-800" },
  { id: "full-text", name: "Full Text", desc: "텍스트 중심", color: "from-violet-500 to-fuchsia-500" },
  { id: "split-screen", name: "Split Screen", desc: "상하 분할", color: "from-blue-500 to-cyan-500" },
  { id: "polaroid", name: "Polaroid", desc: "폴라로이드", color: "from-amber-400 to-orange-400" },
  { id: "retro-vhs", name: "Retro VHS", desc: "레트로 감성", color: "from-purple-600 to-pink-600" },
  { id: "magazine", name: "Magazine", desc: "매거진 풍", color: "from-yellow-500 to-amber-600" },
  { id: "gradient-wave", name: "Gradient", desc: "컬러풀 웨이브", color: "from-green-400 to-cyan-500" },
  { id: "minimal-dark", name: "Dark Minimal", desc: "다크 미니멀", color: "from-gray-700 to-gray-900" },
  { id: "quote", name: "Quote", desc: "명언/인용구", color: "from-emerald-500 to-teal-500" },
  { id: "countdown", name: "Countdown", desc: "카운트다운", color: "from-red-600 to-yellow-500" },
  { id: "duotone", name: "Duotone", desc: "듀오톤 필터", color: "from-cyan-500 to-blue-600" },
  { id: "neon-city", name: "Neon City", desc: "네온 사이버펑크", color: "from-fuchsia-500 to-cyan-400" },
  { id: "paper", name: "Paper", desc: "종이/노트 감성", color: "from-amber-200 to-yellow-300" },
  { id: "comic", name: "Comic", desc: "만화 스타일", color: "from-yellow-400 to-red-500" },
  { id: "minimal-white", name: "White Minimal", desc: "화이트 미니멀", color: "from-gray-200 to-gray-400" },
  { id: "sport", name: "Sport", desc: "스포츠/에너지", color: "from-red-500 to-black" },
  { id: "parallax", name: "Parallax", desc: "패럴랙스 깊이감", color: "from-sky-500 to-indigo-600" },
];

const SUBTITLE_STYLES: { id: SubtitleStyle; name: string }[] = [
  { id: "snap", name: "스냅" },
  { id: "typing", name: "타자기" },
  { id: "bounce", name: "바운스" },
  { id: "highlight", name: "하이라이트" },
  { id: "fade", name: "페이드" },
  { id: "glow", name: "글로우" },
  { id: "neon", name: "네온" },
  { id: "shake", name: "쉐이크" },
  { id: "pop", name: "팝" },
  { id: "slide-left", name: "슬라이드 L" },
  { id: "slide-right", name: "슬라이드 R" },
  { id: "slide-up", name: "슬라이드 Up" },
  { id: "wave", name: "웨이브" },
  { id: "blur-in", name: "블러인" },
  { id: "color-shift", name: "컬러체인지" },
  { id: "outline-pulse", name: "아웃라인" },
  { id: "rotate-in", name: "회전" },
  { id: "glitch", name: "글리치" },
  { id: "karaoke", name: "노래방" },
  { id: "split", name: "스플릿" },
];

const TRANSITIONS: { id: TransitionId; name: string }[] = [
  { id: "fade", name: "페이드" },
  { id: "slide-right", name: "슬라이드 →" },
  { id: "slide-left", name: "슬라이드 ←" },
  { id: "slide-up", name: "슬라이드 ↑" },
  { id: "slide-down", name: "슬라이드 ↓" },
  { id: "wipe-right", name: "와이프 →" },
  { id: "wipe-left", name: "와이프 ←" },
  { id: "wipe-up", name: "와이프 ↑" },
  { id: "wipe-down", name: "와이프 ↓" },
  { id: "flip-right", name: "플립 →" },
  { id: "flip-left", name: "플립 ←" },
  { id: "flip-up", name: "플립 ↑" },
  { id: "flip-down", name: "플립 ↓" },
  { id: "clock-wipe", name: "시계 와이프" },
  { id: "iris", name: "아이리스" },
  { id: "cube-right", name: "큐브 →" },
  { id: "cube-left", name: "큐브 ←" },
  { id: "dissolve", name: "디졸브" },
  { id: "zoom-in", name: "줌 인" },
  { id: "zoom-out", name: "줌 아웃" },
];

const VOICES: { id: string; label: string }[] = [
  { id: "ko-KR-Neural2-A", label: "여성1 (밝은)" },
  { id: "ko-KR-Neural2-B", label: "여성2 (차분)" },
  { id: "ko-KR-Neural2-C", label: "남성1" },
  { id: "ko-KR-Wavenet-A", label: "여성3 (밝은 HQ)" },
  { id: "ko-KR-Wavenet-B", label: "여성4 (차분 HQ)" },
  { id: "ko-KR-Wavenet-C", label: "남성2 (깊은 HQ)" },
  { id: "ko-KR-Wavenet-D", label: "남성3 (젊은 HQ)" },
];

const CAMERA_KEYWORDS = ["줌인", "줌아웃", "클로즈업", "와이드", "팬 왼쪽", "팬 오른쪽", "틸트 업", "틸트 다운", "시네마틱", "패럴랙스", "회전", "정적", "슬로우줌인", "슬로우줌아웃", "드리프트 좌", "드리프트 우", "바운스", "쉐이크", "플래시", "돌리", "브리딩", "스웨이", "close-up", "wide", "pan left", "pan right", "tilt up", "tilt down", "cinematic", "parallax", "rotate", "static", "slow zoom in", "slow zoom out", "drift left", "drift right", "bounce", "shake", "flash", "dolly", "breathe", "sway"];

function extractSubtitleFromPrompt(prompt: string): string {
  let subtitle = prompt;
  for (const kw of CAMERA_KEYWORDS) {
    subtitle = subtitle.replace(new RegExp(kw + "[,\\s]*", "gi"), "");
  }
  return subtitle.trim().replace(/^[,\s]+|[,\s]+$/g, "");
}

const EMPTY_SLIDES: SlideInput[] = Array.from({ length: 5 }, () => ({
  image: null,
  imagePreview: "",
  prompt: "",
  subtitle: "",
  durationSec: 3,
  ttsUrl: "",
  cameraPreset: "auto" as const,
}));

export function ShortsGenerator() {
  const [slides, setSlides] = useState<SlideInput[]>(EMPTY_SLIDES);
  const [template, setTemplate] = useState<TemplateId>("capcut-bold");
  const [subtitleStyle, setSubtitleStyle] = useState<SubtitleStyle>("snap");
  const [transition, setTransition] = useState<TransitionId>("fade");
  const [bgmFile, setBgmFile] = useState<File | null>(null);
  const [bgmPreview, setBgmPreview] = useState("");
  const bgmVolume = 0.15;
  const [ttsFile, setTtsFile] = useState<File | null>(null);
  const [ttsPreview, setTtsPreview] = useState("");
  const [ttsLoading, setTtsLoading] = useState(false);
  const [rendering, setRendering] = useState(false);
  const [renderProgress, setRenderProgress] = useState(0);
  const [renderStatus, setRenderStatus] = useState("idle");
  const [subtitleFontSize, setSubtitleFontSize] = useState(72);
  const [subtitleColor, setSubtitleColor] = useState("#ffffff");
  const [subtitlePosition, setSubtitlePosition] = useState<"bottom" | "center" | "top">("bottom");
  const [subtitleDelay, setSubtitleDelay] = useState(0);
  const [subtitleRotation, setSubtitleRotation] = useState(0);
  const [subtitlePixelY, setSubtitlePixelY] = useState<number | null>(null);
  const [voiceName, setVoiceName] = useState("ko-KR-Wavenet-A");
  const [error, setError] = useState("");

  const handleImageChange = useCallback((index: number, file: File | null) => {
    if (!file) return;
    const preview = URL.createObjectURL(file);
    setSlides((prev) => {
      const next = [...prev];
      if (next[index].imagePreview) URL.revokeObjectURL(next[index].imagePreview);
      next[index] = { ...next[index], image: file, imagePreview: preview };
      return next;
    });
  }, []);

  const translateToKorean = useCallback(async (text: string): Promise<string> => {
    if (!text || /[가-힣]/.test(text)) return text;
    try {
      const res = await fetch("/api/translate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ text, to: "ko" }),
      });
      if (!res.ok) return text;
      const data = await res.json();
      return data.translated || text;
    } catch {
      return text;
    }
  }, []);

  const handlePromptChange = useCallback((index: number, prompt: string) => {
    setSlides((prev) => {
      const next = [...prev];
      const autoSubtitle = extractSubtitleFromPrompt(prompt);
      const wasAutoFilled = next[index].subtitle === "" || next[index].subtitle === extractSubtitleFromPrompt(next[index].prompt);
      next[index] = { ...next[index], prompt, subtitle: wasAutoFilled ? autoSubtitle : next[index].subtitle };
      return next;
    });

    const cleaned = extractSubtitleFromPrompt(prompt);
    if (cleaned && !/[가-힣]/.test(cleaned)) {
      const timer = setTimeout(async () => {
        const translated = await translateToKorean(cleaned);
        setSlides((prev) => {
          const next = [...prev];
          if (next[index].subtitle === cleaned || next[index].subtitle === extractSubtitleFromPrompt(next[index].prompt)) {
            next[index] = { ...next[index], subtitle: translated };
          }
          return next;
        });
      }, 800);
      return () => clearTimeout(timer);
    }
  }, [translateToKorean]);

  const handleSubtitleChange = useCallback((index: number, subtitle: string) => {
    setSlides((prev) => {
      const next = [...prev];
      next[index] = { ...next[index], subtitle };
      return next;
    });
  }, []);

  const handleDurationChange = useCallback((index: number, sec: number) => {
    setSlides((prev) => {
      const next = [...prev];
      next[index] = { ...next[index], durationSec: sec };
      return next;
    });
  }, []);

  const handleCameraChange = useCallback((index: number, preset: CameraPreset | "auto") => {
    setSlides((prev) => {
      const next = [...prev];
      next[index] = { ...next[index], cameraPreset: preset };
      return next;
    });
  }, []);

  const handleDrop = useCallback((index: number, e: React.DragEvent) => {
    e.preventDefault();
    const file = e.dataTransfer.files[0];
    if (file?.type.startsWith("image/")) handleImageChange(index, file);
  }, [handleImageChange]);

  const handleBgmChange = useCallback((file: File | null) => {
    if (!file) return;
    if (bgmPreview) URL.revokeObjectURL(bgmPreview);
    const url = URL.createObjectURL(file);
    setBgmFile(file);
    setBgmPreview(url);
  }, [bgmPreview]);

  const handleTtsFileChange = useCallback((file: File | null) => {
    if (!file) return;
    if (ttsPreview) URL.revokeObjectURL(ttsPreview);
    const url = URL.createObjectURL(file);
    setTtsFile(file);
    setTtsPreview(url);
  }, [ttsPreview]);

  const generateTts = useCallback(async () => {
    setTtsLoading(true);
    setError("");
    try {
      const updated = [...slides];
      for (let i = 0; i < updated.length; i++) {
        const text = updated[i].subtitle || updated[i].prompt;
        if (!text.trim()) continue;
        if (updated[i].ttsUrl) URL.revokeObjectURL(updated[i].ttsUrl);
        const res = await fetch("/api/tts", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ text, voice: voiceName }),
        });
        if (!res.ok) throw new Error(`TTS 생성 실패 (슬라이드 ${i + 1})`);
        const blob = await res.blob();
        updated[i] = { ...updated[i], ttsUrl: URL.createObjectURL(blob) };
      }
      setSlides(updated);
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "TTS 오류");
    } finally {
      setTtsLoading(false);
    }
  }, [slides, voiceName]);

  const autoGenerateTts = useCallback(async () => {
    setTtsLoading(true);
    try {
      const updated = [...slides];
      for (let i = 0; i < updated.length; i++) {
        const text = updated[i].subtitle || updated[i].prompt;
        if (!text.trim()) continue;
        if (updated[i].ttsUrl) URL.revokeObjectURL(updated[i].ttsUrl);
        const res = await fetch("/api/tts", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ text, voice: voiceName }),
        });
        if (!res.ok) continue;
        const blob = await res.blob();
        updated[i] = { ...updated[i], ttsUrl: URL.createObjectURL(blob) };
      }
      setSlides(updated);
    } finally {
      setTtsLoading(false);
    }
  }, [slides, voiceName]);

  const previewSlides = useMemo(
    () => slides.map((s) => ({
      imageUrl: s.imagePreview,
      text: s.subtitle || "텍스트를 입력하세요",
      prompt: s.subtitle,
      durationSec: s.durationSec,
      ttsUrl: s.ttsUrl || undefined,
    })),
    [slides]
  );

  const hasContent = slides.some((s) => s.subtitle.trim() || s.image);
  const totalDuration = slides.reduce((acc, s) => acc + s.durationSec, 0);

  const getRenderStatusLabel = (status: string) => {
    switch (status) {
      case "preparing":
        return "렌더 준비 중";
      case "rendering":
        return "프레임 렌더링 중";
      case "encoding":
        return "인코딩 중";
      case "completed":
        return "완료";
      case "error":
        return "오류";
      default:
        return "렌더링 중";
    }
  };

  const handleRender = async () => {
    setRendering(true);
    setRenderProgress(0);
    setRenderStatus("preparing");
    setError("");

    const requestId = crypto.randomUUID();
    let pollTimer: ReturnType<typeof setTimeout> | null = null;
    let stopped = false;

    const stopPolling = () => {
      stopped = true;
      if (pollTimer) {
        clearTimeout(pollTimer);
        pollTimer = null;
      }
    };

    const pollRenderStatus = async () => {
      if (stopped) return;
      try {
        const res = await fetch(`/api/render-status?requestId=${requestId}`, {
          cache: "no-store",
        });

        if (res.ok) {
          const data = await res.json();
          if (typeof data.progress === "number") {
            setRenderProgress(Math.max(0, Math.min(1, data.progress)));
          }
          if (typeof data.status === "string") {
            setRenderStatus(data.status);
          }
          if (data.status === "completed" || data.status === "error") {
            return;
          }
        }
      } catch {
        // Keep polling while the render request is active.
      }

      if (!stopped) {
        pollTimer = setTimeout(pollRenderStatus, 1000);
      }
    };

    try {
      const formData = new FormData();
      slides.forEach((s, i) => {
        if (s.image) formData.append(`image_${i}`, s.image);
      });
      if (bgmFile) formData.append("bgmFile", bgmFile);
      if (ttsFile) formData.append("ttsFile", ttsFile);
      formData.append("requestId", requestId);
      formData.append("template", template);
      formData.append("subtitleStyle", subtitleStyle);
      formData.append("transition", transition);
      formData.append("subtitleFontSize", String(subtitleFontSize));
      formData.append("subtitleColor", subtitleColor);
      formData.append("subtitlePosition", subtitlePosition);
      formData.append("subtitleDelay", String(subtitleDelay));
      formData.append("subtitleRotation", String(subtitleRotation));
      if (subtitlePixelY != null) formData.append("subtitlePixelY", String(subtitlePixelY));
      formData.append("bgmVolume", String(bgmVolume));
      formData.append("voiceName", voiceName);
      formData.append("slides", JSON.stringify(
        slides.map((s, i) => ({
          text: s.subtitle || `장면 ${i + 1}`,
          prompt: s.subtitle,
          hasImage: !!s.image,
          durationSec: s.durationSec,
        }))
      ));

      void pollRenderStatus();

      const res = await fetch("/api/render", { method: "POST", body: formData });
      if (!res.ok) {
        const errData = await res.json();
        throw new Error(errData.error || "렌더링 실패");
      }

      stopPolling();
      setRenderProgress(1);
      setRenderStatus("completed");

      const blob = await res.blob();
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `shorts_${Date.now()}.mp4`;
      a.click();
      URL.revokeObjectURL(url);
    } catch (err: unknown) {
      stopPolling();
      setRenderStatus("error");
      setError(err instanceof Error ? err.message : "알 수 없는 오류");
    } finally {
      stopPolling();
      setRendering(false);
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-6 py-8">
      <div className="grid grid-cols-1 lg:grid-cols-[1fr_380px] gap-8">
        {/* Left: Input */}
        <div className="space-y-6">
          {/* 1. Templates */}
          <section>
            <h2 className="text-sm font-semibold text-gray-400 uppercase tracking-wider mb-3">
              템플릿
            </h2>
            <div className="grid grid-cols-2 sm:grid-cols-5 gap-2">
              {TEMPLATES.map((t) => (
                <button
                  key={t.id}
                  onClick={() => setTemplate(t.id)}
                  className={`p-3 rounded-lg border-2 transition-all text-left ${
                    template === t.id
                      ? "border-indigo-500 bg-indigo-500/10"
                      : "border-gray-700/50 bg-gray-800/30 hover:border-gray-600"
                  }`}
                >
                  <div className={`w-full h-1.5 rounded bg-gradient-to-r ${t.color} mb-2`} />
                  <div className="text-xs font-bold text-white truncate">{t.name}</div>
                  <div className="text-[10px] text-gray-500 truncate">{t.desc}</div>
                </button>
              ))}
            </div>
          </section>

          {/* 2. [Subtitle effects] | [Transition effects] - side by side */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {/* Subtitle effects */}
            <section>
              <h2 className="text-sm font-semibold text-gray-400 uppercase tracking-wider mb-3">
                자막 효과 ({SUBTITLE_STYLES.length}개)
              </h2>
              <div className="grid grid-cols-5 gap-1.5">
                {SUBTITLE_STYLES.map((s) => (
                  <button
                    key={s.id}
                    onClick={() => setSubtitleStyle(s.id)}
                    className={`py-1.5 rounded-lg border text-[11px] transition-all ${
                      subtitleStyle === s.id
                        ? "border-indigo-500 bg-indigo-500/10 text-indigo-300 font-bold"
                        : "border-gray-700/50 bg-gray-800/30 text-gray-500 hover:border-gray-600"
                    }`}
                  >
                    {s.name}
                  </button>
                ))}
              </div>
            </section>

            {/* Transition effects */}
            <section>
              <h2 className="text-sm font-semibold text-gray-400 uppercase tracking-wider mb-3">
                전환 효과 ({TRANSITIONS.length}개)
              </h2>
              <div className="grid grid-cols-5 gap-1.5">
                {TRANSITIONS.map((t) => (
                  <button
                    key={t.id}
                    onClick={() => setTransition(t.id)}
                    className={`py-1.5 rounded-lg border text-[11px] transition-all ${
                      transition === t.id
                        ? "border-emerald-500 bg-emerald-500/10 text-emerald-300 font-bold"
                        : "border-gray-700/50 bg-gray-800/30 text-gray-500 hover:border-gray-600"
                    }`}
                  >
                    {t.name}
                  </button>
                ))}
              </div>
            </section>
          </div>

          {/* 3. Font Options */}
          <section className="bg-gray-800/30 border border-gray-700/50 rounded-xl p-4 flex flex-wrap items-center gap-6">
            <div className="flex items-center gap-3">
              <span className="text-xs font-semibold text-gray-400 uppercase tracking-wider">Font</span>
              <input
                type="range"
                min={40}
                max={120}
                value={subtitleFontSize}
                onChange={(e) => setSubtitleFontSize(Number(e.target.value))}
                className="w-28 h-1.5 accent-indigo-500 cursor-pointer"
              />
              <span className="text-xs font-bold text-indigo-300 w-10 text-center tabular-nums">{subtitleFontSize}px</span>
            </div>

            <div className="flex items-center gap-3">
              <span className="text-xs font-semibold text-gray-400 uppercase tracking-wider">Color</span>
              <div className="flex gap-2 items-center">
                {[
                  { name: "white", hex: "#ffffff" },
                  { name: "yellow", hex: "#ffff00" },
                  { name: "green", hex: "#00ff00" },
                  { name: "cyan", hex: "#00ffff" },
                  { name: "pink", hex: "#ff00ff" },
                  { name: "red", hex: "#ff0000" },
                ].map((c) => (
                  <button
                    key={c.hex}
                    onClick={() => setSubtitleColor(c.hex)}
                    className={`w-6 h-6 rounded-full border-2 transition-all ${
                      subtitleColor === c.hex ? "border-indigo-400 scale-125 shadow-lg shadow-indigo-500/50" : "border-transparent hover:scale-110"
                    }`}
                    style={{ backgroundColor: c.hex }}
                  />
                ))}
                <input
                  type="color"
                  value={subtitleColor}
                  onChange={(e) => setSubtitleColor(e.target.value)}
                  className="w-6 h-6 rounded-full border-2 border-gray-600 cursor-pointer bg-transparent appearance-none [&::-webkit-color-swatch-wrapper]:p-0 [&::-webkit-color-swatch]:rounded-full [&::-webkit-color-swatch]:border-none"
                  title="커스텀 색상"
                />
              </div>
            </div>

            <div className="flex items-center gap-3">
              <span className="text-xs font-semibold text-gray-400 uppercase tracking-wider">Pos</span>
              <div className="flex bg-gray-900 rounded-lg p-1">
                {(["top", "center", "bottom"] as const).map((p) => (
                  <button
                    key={p}
                    onClick={() => { setSubtitlePosition(p); setSubtitlePixelY(null); }}
                    className={`w-8 h-8 rounded-md transition-all flex items-center justify-center ${
                      subtitlePixelY == null && subtitlePosition === p ? "bg-indigo-600 text-white" : "text-gray-500 hover:text-gray-300"
                    }`}
                    title={p}
                  >
                    <svg width="14" height="14" viewBox="0 0 14 14" fill="none">
                      <rect x="1" y="1" width="12" height="12" rx="1.5" stroke="currentColor" strokeWidth="1.2" opacity="0.4" />
                      {p === "top" && <rect x="3" y="2.5" width="8" height="2" rx="0.5" fill="currentColor" />}
                      {p === "center" && <rect x="3" y="6" width="8" height="2" rx="0.5" fill="currentColor" />}
                      {p === "bottom" && <rect x="3" y="9.5" width="8" height="2" rx="0.5" fill="currentColor" />}
                    </svg>
                  </button>
                ))}
              </div>
              {subtitlePixelY != null && (
                <button
                  onClick={() => setSubtitlePixelY(null)}
                  className="text-[10px] text-indigo-400 hover:text-indigo-300"
                  title="드래그 위치 초기화"
                >
                  리셋
                </button>
              )}
            </div>

            <div className="flex items-center gap-3">
              <span className="text-xs font-semibold text-gray-400 uppercase tracking-wider">Delay</span>
              <div className="flex bg-gray-900 rounded-lg p-1 gap-0.5">
                {[0, 0.5, 1, 1.5, 2].map((d) => (
                  <button
                    key={d}
                    onClick={() => setSubtitleDelay(d)}
                    className={`px-2 h-7 rounded-md text-[11px] font-medium transition-all ${
                      subtitleDelay === d ? "bg-indigo-600 text-white" : "text-gray-500 hover:text-gray-300"
                    }`}
                  >
                    {d}s
                  </button>
                ))}
              </div>
            </div>

            <div className="flex items-center gap-3">
              <span className="text-xs font-semibold text-gray-400 uppercase tracking-wider">Tilt</span>
              <input
                type="range"
                min={-15}
                max={15}
                step={1}
                value={subtitleRotation}
                onChange={(e) => setSubtitleRotation(Number(e.target.value))}
                className="w-24 h-1.5 accent-indigo-500 cursor-pointer"
              />
              <span className="text-xs font-bold text-indigo-300 w-10 text-center tabular-nums">{subtitleRotation}°</span>
            </div>
          </section>

          {/* 4. Audio section - vertical layout */}
          <section className="space-y-2">
            <h2 className="text-sm font-semibold text-gray-400 uppercase tracking-wider mb-2">
              오디오
            </h2>
            {/* BGM row */}
            <div className="flex items-center gap-3 bg-gray-800/30 border border-gray-700/50 rounded-lg px-3 py-2">
              <span className="text-xs font-semibold text-gray-400 w-16 flex-shrink-0">배경음악</span>
              <button
                onClick={() => {
                  const input = document.createElement("input");
                  input.type = "file";
                  input.accept = "audio/*";
                  input.onchange = (e) => {
                    const file = (e.target as HTMLInputElement).files?.[0];
                    handleBgmChange(file || null);
                  };
                  input.click();
                }}
                className="px-3 py-1.5 rounded-lg border border-gray-700 bg-gray-900 text-xs text-gray-400 hover:border-gray-600 transition-all"
              >
                {bgmFile ? bgmFile.name.slice(0, 25) : "파일 선택"}
              </button>
              {bgmFile && (
                <button
                  onClick={() => {
                    if (bgmPreview) URL.revokeObjectURL(bgmPreview);
                    setBgmFile(null);
                    setBgmPreview("");
                  }}
                  className="text-xs text-red-400 hover:text-red-300"
                >
                  제거
                </button>
              )}
            </div>
            {/* TTS row */}
            <div className="flex items-center gap-3 bg-gray-800/30 border border-gray-700/50 rounded-lg px-3 py-2">
              <span className="text-xs font-semibold text-gray-400 w-16 flex-shrink-0">음성자막</span>
              <select
                value={voiceName}
                onChange={(e) => setVoiceName(e.target.value)}
                className="h-7 rounded border border-gray-700 bg-gray-900 text-xs text-white px-2 focus:outline-none focus:border-indigo-500 appearance-none cursor-pointer"
                style={{ backgroundImage: "url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='12' height='12' fill='%239ca3af' viewBox='0 0 16 16'%3E%3Cpath d='M8 11L3 6h10z'/%3E%3C/svg%3E\")", backgroundRepeat: "no-repeat", backgroundPosition: "right 6px center", paddingRight: 20 }}
              >
                {VOICES.map((v) => (
                  <option key={v.id} value={v.id}>{v.label}</option>
                ))}
              </select>
              <button
                onClick={() => {
                  const input = document.createElement("input");
                  input.type = "file";
                  input.accept = "audio/*";
                  input.onchange = (e) => {
                    const file = (e.target as HTMLInputElement).files?.[0];
                    handleTtsFileChange(file || null);
                  };
                  input.click();
                }}
                className="px-3 py-1.5 rounded-lg border border-gray-700 bg-gray-900 text-xs text-gray-400 hover:border-gray-600 transition-all"
              >
                {ttsFile ? ttsFile.name.slice(0, 20) : "파일 선택"}
              </button>
              {ttsFile && (
                <button
                  onClick={() => {
                    if (ttsPreview) URL.revokeObjectURL(ttsPreview);
                    setTtsFile(null);
                    setTtsPreview("");
                  }}
                  className="text-xs text-red-400 hover:text-red-300"
                >
                  제거
                </button>
              )}
            </div>
          </section>

          {/* 5. Slides */}
          <section>
            <div className="flex justify-between items-center mb-3">
              <h2 className="text-sm font-semibold text-gray-400 uppercase tracking-wider">
                슬라이드 ({slides.filter((s) => s.subtitle.trim() || s.image).length}/5)
              </h2>
              <span className="text-xs text-gray-500">총 {totalDuration}초</span>
            </div>
            <div className="space-y-3">
              {slides.map((slide, i) => {
                const resolvedCamera = slide.cameraPreset === "auto"
                  ? (slide.subtitle ? detectCameraPreset(slide.subtitle) : "ken-burns")
                  : slide.cameraPreset;
                return (
                  <div key={i} className="bg-gray-800/50 rounded-xl p-3 border border-gray-700 space-y-2">
                    <div className="flex gap-3 items-center">
                      {/* Image upload */}
                      <div
                        className={`drop-zone w-14 h-14 flex-shrink-0 flex items-center justify-center rounded-lg overflow-hidden ${
                          slide.imagePreview ? "border-solid border-gray-600" : ""
                        }`}
                        onDrop={(e) => handleDrop(i, e)}
                        onDragOver={(e) => e.preventDefault()}
                        onClick={() => {
                          const input = document.createElement("input");
                          input.type = "file";
                          input.accept = "image/*";
                          input.onchange = (e) => {
                            const file = (e.target as HTMLInputElement).files?.[0];
                            handleImageChange(i, file || null);
                          };
                          input.click();
                        }}
                      >
                        {slide.imagePreview ? (
                          <img src={slide.imagePreview} alt={`${i + 1}`} className="w-full h-full object-cover" />
                        ) : (
                          <div className="text-gray-500 text-xs text-center">
                            <div className="text-lg">+</div>
                          </div>
                        )}
                      </div>

                      <div className="flex-1 flex flex-col justify-center gap-1">
                        <div className="flex items-center gap-2">
                          <span className="text-xs text-gray-500 w-4">{i + 1}</span>
                          <input
                            value={slide.subtitle}
                            onChange={(e) => handleSubtitleChange(i, e.target.value)}
                            placeholder="자막을 입력하세요"
                            className="flex-1 bg-gray-900 border border-gray-700 rounded-lg px-3 py-2 text-sm text-white placeholder-gray-600 focus:outline-none focus:border-indigo-500 transition-colors"
                          />
                        </div>
                      </div>
                    </div>

                    {/* Bottom row - duration buttons + camera dropdown */}
                    <div className="flex items-center gap-3">
                      <div className="flex items-center gap-1">
                        {[2, 3, 4, 5, 6, 8].map((s) => (
                          <button
                            key={s}
                            onClick={() => handleDurationChange(i, s)}
                            className={`w-7 h-7 rounded text-[10px] font-medium transition-all ${
                              slide.durationSec === s
                                ? "bg-indigo-500/20 border border-indigo-500 text-indigo-300"
                                : "bg-gray-800/50 border border-gray-700/50 text-gray-500 hover:border-gray-600"
                            }`}
                          >
                            {s}s
                          </button>
                        ))}
                      </div>
                      <select
                        value={slide.cameraPreset}
                        onChange={(e) => handleCameraChange(i, e.target.value as CameraPreset | "auto")}
                        className="h-7 rounded border border-gray-600 bg-gray-900 text-xs text-white px-2 focus:outline-none focus:border-indigo-500 appearance-none cursor-pointer"
                        style={{ backgroundImage: "url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='12' height='12' fill='%239ca3af' viewBox='0 0 16 16'%3E%3Cpath d='M8 11L3 6h10z'/%3E%3C/svg%3E\")", backgroundRepeat: "no-repeat", backgroundPosition: "right 6px center", paddingRight: 20 }}
                      >
                        <option value="auto">카메라: 자동</option>
                        {CAMERA_PRESETS.map((cp) => (
                          <option key={cp.id} value={cp.id}>{cp.label}</option>
                        ))}
                      </select>
                    </div>
                  </div>
                );
              })}
            </div>
          </section>

          {/* Render */}
          <button
            onClick={handleRender}
            disabled={!hasContent || rendering}
            className={`w-full py-4 rounded-xl font-bold text-lg transition-all ${
              hasContent && !rendering
                ? "bg-indigo-600 hover:bg-indigo-500 text-white shadow-lg shadow-indigo-500/25"
                : "bg-gray-700 text-gray-500 cursor-not-allowed"
            }`}
          >
            {rendering ? (
              <span className="flex items-center justify-center gap-2">
                <svg className="animate-spin h-5 w-5" viewBox="0 0 24 24">
                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" fill="none" />
                  <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
                </svg>
                {getRenderStatusLabel(renderStatus)}... {Math.round(renderProgress * 100)}%
              </span>
            ) : (
              `MP4 영상 생성 (${totalDuration}초)`
            )}
          </button>

          {rendering && (
            <div className="space-y-2">
              <div className="flex items-center justify-between text-xs text-gray-400">
                <span>{getRenderStatusLabel(renderStatus)}</span>
                <span>{Math.round(renderProgress * 100)}%</span>
              </div>
              <div className="h-2 overflow-hidden rounded-full bg-gray-800">
                <div
                  className="h-full rounded-full bg-indigo-500 transition-all duration-500"
                  style={{ width: `${Math.max(4, Math.round(renderProgress * 100))}%` }}
                />
              </div>
            </div>
          )}

          {error && (
            <div className="bg-red-500/10 border border-red-500/30 text-red-400 rounded-lg p-3 text-sm">{error}</div>
          )}
        </div>

        {/* Right: Preview */}
        <div className="lg:sticky lg:top-24 lg:self-start">
          <h2 className="text-sm font-semibold text-gray-400 uppercase tracking-wider mb-3">미리보기</h2>
          <div className="bg-gray-800/50 rounded-xl border border-gray-700 overflow-hidden">
            <VideoPreview
              slides={previewSlides}
              template={template}
              subtitleStyle={subtitleStyle}
              transition={transition}
              subtitleFontSize={subtitleFontSize}
              subtitleColor={subtitleColor}
              subtitlePosition={subtitlePosition}
              subtitleDelay={subtitleDelay}
              subtitleRotation={subtitleRotation}
              subtitlePixelY={subtitlePixelY}
              onSubtitlePixelYChange={setSubtitlePixelY}
            />
          </div>
          <p className="text-xs text-gray-600 mt-2 text-center">1080 x 1920 (9:16) &bull; 30fps &bull; {totalDuration}초</p>
        </div>
      </div>
    </div>
  );
}
