"use client";

import React, { useState, useCallback, useMemo } from "react";
import dynamic from "next/dynamic";
import type { TemplateId, SubtitleStyle, TransitionId, EffectId } from "@/remotion/types";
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
  subtitleX: number;
  subtitleY: number;
  subtitleFontSize: number;
  subtitleColor: string;
};

const TEMPLATES: { id: TemplateId; name: string; desc: string; color: string }[] = [
  { id: "capcut-bold", name: "CapCut Bold", desc: "굵은 자막 + 줌", color: "from-pink-500 to-rose-500" },
  { id: "canva-clean", name: "Canva Clean", desc: "미니멀 깔끔", color: "from-indigo-500 to-purple-500" },
  { id: "news-flash", name: "News Flash", desc: "뉴스 속보", color: "from-red-500 to-orange-500" },
  { id: "cinematic", name: "Cinematic", desc: "영화풍 레터박스", color: "from-gray-600 to-gray-800" },
  { id: "full-text", name: "Full Text", desc: "텍스트 중심", color: "from-violet-500 to-fuchsia-500" },
  { id: "filmstrip", name: "Filmstrip", desc: "필름스트립", color: "from-blue-500 to-cyan-500" },
  { id: "polaroid", name: "Polaroid", desc: "폴라로이드", color: "from-amber-400 to-orange-400" },
  { id: "retro-vhs", name: "Retro VHS", desc: "레트로 감성", color: "from-purple-600 to-pink-600" },
  { id: "magazine", name: "Magazine", desc: "매거진 풍", color: "from-yellow-500 to-amber-600" },
  { id: "gradient-wave", name: "Neon Glow", desc: "네온 글로우 프레임", color: "from-fuchsia-500 to-cyan-400" },
  { id: "minimal-dark", name: "Dark Minimal", desc: "다크 미니멀", color: "from-gray-700 to-gray-900" },
  { id: "quote", name: "Quote", desc: "명언/인용구", color: "from-emerald-500 to-teal-500" },
  { id: "spotlight", name: "Spotlight", desc: "스포트라이트", color: "from-red-600 to-yellow-500" },
  { id: "vintage", name: "Vintage", desc: "빈티지 감성", color: "from-cyan-500 to-blue-600" },
  { id: "neon-city", name: "Neon City", desc: "네온 사이버펑크", color: "from-fuchsia-500 to-cyan-400" },
  { id: "paper", name: "Chat", desc: "메시지 대화창", color: "from-amber-200 to-yellow-300" },
  { id: "comic", name: "TikTok", desc: "틱톡 UI", color: "from-yellow-400 to-red-500" },
  { id: "minimal-white", name: "Album Cover", desc: "앨범 표지", color: "from-gray-200 to-gray-400" },
  { id: "typewriter", name: "iOS Notify", desc: "알림 스타일", color: "from-red-500 to-black" },
  { id: "bokeh", name: "Bokeh", desc: "보케 블러", color: "from-sky-500 to-indigo-600" },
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
  { id: "split", name: "스플릿" },
  { id: "karaoke", name: "줌팝" },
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

const EFFECTS: { id: EffectId; name: string }[] = [
  { id: "none", name: "없음" },
  { id: "blur", name: "블러" },
  { id: "dreamy", name: "몽환" },
  { id: "grayscale", name: "흑백" },
  { id: "sepia", name: "세피아" },
  { id: "flash-key", name: "플래시키" },
  { id: "zoom-blur", name: "줌블러" },
  { id: "pink-alert", name: "핑크알림" },
  { id: "rgb-glitch", name: "RGB글리치" },
  { id: "chromatic-aberration", name: "색수차" },
  { id: "vignette", name: "비네팅" },
  { id: "scanlines", name: "스캔라인" },
  { id: "film-grain", name: "필름그레인" },
  { id: "cross-split", name: "크로스분할" },
  { id: "nine-split", name: "9분할" },
  { id: "mirror", name: "미러" },
  { id: "shake", name: "쉐이크" },
  { id: "invert-flash", name: "반전플래시" },
  { id: "pulse-glitch", name: "펄스글리치" },
  { id: "light-leak", name: "라이트릭" },
];

const VOICES: { id: string; label: string }[] = [
  { id: "ko-KR-Wavenet-A", label: "여성 · 밝은 톤" },
  { id: "ko-KR-Neural2-A", label: "여성 · 또렷한 톤" },
  { id: "ko-KR-Wavenet-B", label: "여성 · 차분한 톤" },
  { id: "ko-KR-Neural2-B", label: "여성 · 부드러운 톤" },
  { id: "ko-KR-Wavenet-C", label: "남성 · 깊은 톤" },
  { id: "ko-KR-Wavenet-D", label: "남성 · 젊은 톤" },
  { id: "ko-KR-Neural2-C", label: "남성 · 차분한 톤" },
];

const CAMERA_KEYWORDS = ["줌인", "줌아웃", "클로즈업", "와이드", "팬 왼쪽", "팬 오른쪽", "틸트 업", "틸트 다운", "시네마틱", "패럴랙스", "회전", "정적", "슬로우줌인", "슬로우줌아웃", "드리프트 좌", "드리프트 우", "바운스", "쉐이크", "플래시", "돌리", "브리딩", "스웨이", "close-up", "wide", "pan left", "pan right", "tilt up", "tilt down", "cinematic", "parallax", "rotate", "static", "slow zoom in", "slow zoom out", "drift left", "drift right", "bounce", "shake", "flash", "dolly", "breathe", "sway"];

function extractSubtitleFromPrompt(prompt: string): string {
  let subtitle = prompt;
  for (const kw of CAMERA_KEYWORDS) {
    subtitle = subtitle.replace(new RegExp(kw + "[,\\s]*", "gi"), "");
  }
  return subtitle.trim().replace(/^[,\s]+|[,\s]+$/g, "");
}

const createEmptySlide = (): SlideInput => ({
  image: null,
  imagePreview: "",
  prompt: "",
  subtitle: "",
  durationSec: 3,
  ttsUrl: "",
  cameraPreset: "auto" as const,
  subtitleX: 540,
  subtitleY: -1,
  subtitleFontSize: 72,
  subtitleColor: "#ffffff",
});

const EMPTY_SLIDES: SlideInput[] = Array.from({ length: 5 }, createEmptySlide);

export function ShortsGenerator() {
  const [slides, setSlides] = useState<SlideInput[]>(EMPTY_SLIDES);
  const [template, setTemplate] = useState<TemplateId>("capcut-bold");
  const [subtitleStyle, setSubtitleStyle] = useState<SubtitleStyle>("snap");
  const [transition, setTransition] = useState<TransitionId>("fade");
  const [effect, setEffect] = useState<EffectId>("none");
  const [bgmFile, setBgmFile] = useState<File | null>(null);
  const [bgmPreview, setBgmPreview] = useState("");
  const bgmVolume = 0.15;
  const [ttsFile, setTtsFile] = useState<File | null>(null);
  const [ttsPreview, setTtsPreview] = useState("");
  const [ttsLoading, setTtsLoading] = useState(false);
  const [rendering, setRendering] = useState(false);
  const [renderProgress, setRenderProgress] = useState(0);
  const [renderStatus, setRenderStatus] = useState("idle");
  const [voiceName, setVoiceName] = useState("ko-KR-Wavenet-A");
  const [error, setError] = useState("");
  const [selectedSlideIndex, setSelectedSlideIndex] = useState(0);
  const [subtitleRotation, setSubtitleRotation] = useState(0);
  const [editMode, setEditMode] = useState(false);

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
    if (file?.type.startsWith("image/") || file?.type.startsWith("video/")) handleImageChange(index, file);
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
    const reader = new FileReader();
    reader.onload = (e) => {
      const text = e.target?.result as string;
      const lines = text.split(/\r?\n/).filter((l) => l.trim());
      setSlides((prev) => {
        const next = [...prev];
        for (let i = 0; i < next.length; i++) {
          next[i] = { ...next[i], subtitle: lines[i]?.trim() || "" };
        }
        return next;
      });
    };
    reader.readAsText(file);
    setTtsFile(file);
    setTtsPreview(file.name);
  }, []);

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
        const objectUrl = URL.createObjectURL(blob);
        const audio = new Audio(objectUrl);
        await new Promise<void>((resolve) => { audio.onloadedmetadata = () => resolve(); });
        const dur = audio.duration;
        updated[i] = { ...updated[i], ttsUrl: objectUrl, durationSec: Math.ceil(dur + 0.5) };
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
      imageUrl: s.image?.type.startsWith('video/') ? '' : (s.imagePreview || ''),
      videoUrl: s.image?.type.startsWith('video/') ? s.imagePreview : undefined,
      text: s.subtitle || "텍스트를 입력하세요",
      prompt: s.subtitle,
      durationSec: s.durationSec,
      ttsUrl: s.ttsUrl || undefined,
      subtitleX: s.subtitleX,
      subtitleY: s.subtitleY,
      subtitleFontSize: s.subtitleFontSize,
      subtitleColor: s.subtitleColor,
    })),
    [slides]
  );

  const hasContent = slides.some((s) => s.subtitle.trim() || s.image);
  const totalDuration = slides.reduce((acc, s) => acc + s.durationSec, 0);

  const selectedSlide = slides[selectedSlideIndex] || slides[0];

  const updateSlideSubtitle = useCallback((index: number, updates: Partial<Pick<SlideInput, "subtitleX" | "subtitleY" | "subtitleFontSize" | "subtitleColor">>) => {
    setSlides((prev) => {
      const next = [...prev];
      next[index] = { ...next[index], ...updates };
      return next;
    });
  }, []);

  const addSlide = useCallback(() => {
    setSlides((prev) => [...prev, createEmptySlide()]);
  }, []);

  const removeSlide = useCallback((index: number) => {
    setSlides((prev) => {
      if (prev.length <= 1) return prev;
      const next = [...prev];
      if (next[index].imagePreview) URL.revokeObjectURL(next[index].imagePreview);
      next.splice(index, 1);
      return next;
    });
    setSelectedSlideIndex((prev) => Math.min(prev, slides.length - 2));
  }, [slides.length]);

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
      <div className="grid grid-cols-1 lg:grid-cols-[1fr_280px] gap-5 lg:h-[calc(100vh-4rem)]">
        {/* Left: Input — 독립 스크롤, 스크롤바 숨김 */}
        <div className="space-y-6 lg:overflow-y-auto" style={{ scrollbarWidth: "none" }}>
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

          {/* 2. [Subtitle effects] | [Transition effects] | [Effects] */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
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
                    className={`py-1 rounded-lg border text-[10px] h-8 flex items-center justify-center overflow-hidden transition-all ${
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
                    className={`py-1 rounded-lg border text-[10px] h-8 flex items-center justify-center overflow-hidden transition-all ${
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

            {/* Visual effects */}
            <section>
              <h2 className="text-sm font-semibold text-gray-400 uppercase tracking-wider mb-3">
                영상 효과 ({EFFECTS.length}개)
              </h2>
              <div className="grid grid-cols-5 gap-1.5">
                {EFFECTS.map((e) => (
                  <button
                    key={e.id}
                    onClick={() => setEffect(e.id)}
                    className={`py-1 rounded-lg border text-[10px] h-8 flex items-center justify-center overflow-hidden transition-all ${
                      effect === e.id
                        ? "border-amber-500 bg-amber-500/10 text-amber-300 font-bold"
                        : "border-gray-700/50 bg-gray-800/30 text-gray-500 hover:border-gray-600"
                    }`}
                  >
                    {e.name}
                  </button>
                ))}
              </div>
            </section>
          </div>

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
                {bgmFile ? bgmFile.name.slice(0, 25) : "음악파일(.mp3)"}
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
            {/* TTS row - 파일선택 먼저, 성우 우측 */}
            <div className="flex items-center gap-3 bg-gray-800/30 border border-gray-700/50 rounded-lg px-3 py-2">
              <span className="text-xs font-semibold text-gray-400 w-16 flex-shrink-0">음성자막</span>
              <button
                onClick={() => {
                  const input = document.createElement("input");
                  input.type = "file";
                  input.accept = ".txt";
                  input.onchange = (e) => {
                    const file = (e.target as HTMLInputElement).files?.[0];
                    handleTtsFileChange(file || null);
                  };
                  input.click();
                }}
                className="px-3 py-1.5 rounded-lg border border-gray-700 bg-gray-900 text-xs text-gray-400 hover:border-gray-600 transition-all"
              >
                {ttsFile ? ttsFile.name.slice(0, 20) : "자막 파일(.txt)"}
              </button>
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
                onClick={generateTts}
                disabled={ttsLoading || !slides.some((s) => s.subtitle.trim())}
                className={`px-3 py-1.5 rounded-lg border text-xs font-semibold transition-all ${
                  ttsLoading || !slides.some((s) => s.subtitle.trim())
                    ? "border-gray-700 bg-gray-800 text-gray-600 cursor-not-allowed"
                    : "border-indigo-500 bg-indigo-500/20 text-indigo-300 hover:bg-indigo-500/30"
                }`}
              >
                {ttsLoading ? (
                  <span className="flex items-center gap-1">
                    <svg className="animate-spin h-3 w-3" viewBox="0 0 24 24">
                      <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" fill="none" />
                      <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
                    </svg>
                    생성중...
                  </span>
                ) : "음성 생성"}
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
              <div className="flex items-center gap-2">
                <h2 className="text-sm font-semibold text-gray-400 uppercase tracking-wider">
                  슬라이드 ({slides.filter((s) => s.subtitle.trim() || s.image).length}/{slides.length})
                </h2>
                <button
                  onClick={addSlide}
                  className="w-6 h-6 rounded-md bg-indigo-600/20 border border-indigo-500/50 text-indigo-400 text-sm font-bold hover:bg-indigo-600/40 transition-all flex items-center justify-center"
                  title="슬라이드 추가"
                >+</button>
              </div>
              <span className="text-xs text-gray-500">총 {totalDuration}초 · {slides.length}장</span>
            </div>
            <div className="space-y-3">
              {slides.map((slide, i) => {
                const resolvedCamera = slide.cameraPreset === "auto"
                  ? (slide.subtitle ? detectCameraPreset(slide.subtitle) : "ken-burns")
                  : slide.cameraPreset;
                return (
                  <div key={i} onClick={() => setSelectedSlideIndex(i)} className={`rounded-xl p-3 border space-y-2 cursor-pointer transition-all ${selectedSlideIndex === i ? "bg-indigo-900/20 border-indigo-500/50" : "bg-gray-800/50 border-gray-700 hover:border-gray-600"}`}>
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
                          input.accept = "image/*,video/*";
                          input.onchange = (e) => {
                            const file = (e.target as HTMLInputElement).files?.[0];
                            handleImageChange(i, file || null);
                          };
                          input.click();
                        }}
                      >
                        {slide.imagePreview ? (
                          slide.image?.type.startsWith('video/') ? (
                            <video src={slide.imagePreview} className="w-full h-full object-cover" muted autoPlay loop />
                          ) : (
                            <img src={slide.imagePreview} alt={`${i + 1}`} className="w-full h-full object-cover" />
                          )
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
                          {slides.length > 1 && (
                            <button
                              onClick={() => removeSlide(i)}
                              className="w-7 h-7 flex-shrink-0 rounded-md bg-red-900/20 border border-red-800/50 text-red-400 text-xs hover:bg-red-900/40 transition-all flex items-center justify-center"
                              title="슬라이드 삭제"
                            >✕</button>
                          )}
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
        <div className="lg:overflow-y-auto" style={{ scrollbarWidth: "none" }}>
          {/* 헤더: 재생/편집 토글 + 슬라이드 번호 */}
          <div className="flex items-center justify-between mb-2">
            <div className="flex items-center gap-1 bg-gray-800/30 border border-gray-700/50 rounded-lg p-0.5">
              <button onClick={() => setEditMode(false)}
                className={`px-2.5 py-1 rounded-md text-[11px] font-medium transition-all flex items-center gap-1 ${!editMode ? "bg-gray-700 text-white" : "text-gray-500 hover:text-gray-300"}`}>
                <svg width="10" height="10" viewBox="0 0 24 24" fill="currentColor"><polygon points="6 3 20 12 6 21" /></svg>
                재생
              </button>
              <button onClick={() => setEditMode(true)}
                className={`px-2.5 py-1 rounded-md text-[11px] font-medium transition-all flex items-center gap-1 ${editMode ? "bg-indigo-600 text-white" : "text-gray-500 hover:text-gray-300"}`}>
                <svg width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><path d="M17 3a2.828 2.828 0 1 1 4 4L7.5 20.5 2 22l1.5-5.5L17 3z"/></svg>
                편집
              </button>
            </div>
            <span className="text-[10px] text-gray-500">슬라이드 {selectedSlideIndex + 1} · {totalDuration}초</span>
          </div>
          <div className="bg-gray-800/50 rounded-xl border border-gray-700 overflow-hidden">
            <VideoPreview
              slides={previewSlides}
              template={template}
              subtitleStyle={subtitleStyle}
              transition={transition}
              effect={effect}
              subtitleRotation={subtitleRotation}
              selectedSlideIndex={selectedSlideIndex}
              onSubtitleMove={(nx, ny) => updateSlideSubtitle(selectedSlideIndex, { subtitleX: nx, subtitleY: ny })}
              onSubtitleResize={(fs) => updateSlideSubtitle(selectedSlideIndex, { subtitleFontSize: fs })}
              onSubtitleRotate={(deg) => setSubtitleRotation(deg)}
              editMode={editMode}
            />
          </div>

          {/* 자막 스타일 */}
          <div className="mt-3 bg-gray-800/50 rounded-xl border border-gray-700 p-3 space-y-2">
            {/* 크기 + 회전 — 한 줄, 동일 너비 */}
            <div className="grid grid-cols-2 gap-2">
              <div className="flex items-center gap-1">
                <span className="text-[10px] text-gray-500 w-5 flex-shrink-0">크기</span>
                <input type="range" min={24} max={160} value={selectedSlide.subtitleFontSize}
                  onChange={(e) => updateSlideSubtitle(selectedSlideIndex, { subtitleFontSize: Number(e.target.value) })}
                  onWheel={(e) => e.currentTarget.blur()}
                  className="flex-1 h-1 bg-gray-700 rounded-full appearance-none cursor-pointer accent-indigo-500 min-w-0" />
                <span className="text-[10px] text-indigo-400 font-mono w-6 text-right flex-shrink-0">{selectedSlide.subtitleFontSize}</span>
              </div>
              <div className="flex items-center gap-1">
                <span className="text-[10px] text-gray-500 w-5 flex-shrink-0">회전</span>
                <input type="range" min={-45} max={45} value={subtitleRotation}
                  onChange={(e) => setSubtitleRotation(Number(e.target.value))}
                  onWheel={(e) => e.currentTarget.blur()}
                  className="flex-1 h-1 bg-gray-700 rounded-full appearance-none cursor-pointer accent-indigo-500 min-w-0" />
                <span className="text-[10px] text-indigo-400 font-mono w-6 text-right flex-shrink-0">{subtitleRotation}°</span>
              </div>
            </div>

            {/* 색상 + 전체 적용 — 한 줄 */}
            <div className="flex items-center gap-1.5">
              {["#ffffff", "#FFD700", "#00FF88", "#FF6B6B", "#00D4FF", "#FF69B4", "#000000"].map((c) => (
                <button key={c}
                  onClick={() => updateSlideSubtitle(selectedSlideIndex, { subtitleColor: c })}
                  className={`w-5 h-5 rounded-sm transition-all ${selectedSlide.subtitleColor.toUpperCase() === c.toUpperCase() ? "ring-2 ring-indigo-400 ring-offset-1 ring-offset-gray-900" : "ring-1 ring-gray-700"}`}
                  style={{ backgroundColor: c }} />
              ))}
              <label className="w-5 h-5 rounded-sm ring-1 ring-gray-700 cursor-pointer overflow-hidden relative flex-shrink-0">
                <div className="absolute inset-0" style={{ background: "conic-gradient(red, yellow, lime, aqua, blue, magenta, red)" }} />
                <input type="color" value={selectedSlide.subtitleColor}
                  onChange={(e) => updateSlideSubtitle(selectedSlideIndex, { subtitleColor: e.target.value })}
                  className="absolute inset-0 opacity-0 cursor-pointer" />
              </label>
              <button
                onClick={() => {
                  const { subtitleX, subtitleY, subtitleFontSize: fs, subtitleColor: sc } = selectedSlide;
                  setSlides((prev) => prev.map((s) => ({ ...s, subtitleX, subtitleY, subtitleFontSize: fs, subtitleColor: sc })));
                }}
                className="ml-auto px-2 py-0.5 rounded text-[10px] font-medium bg-gray-700/50 border border-gray-600 text-gray-500 hover:text-white hover:border-indigo-500 transition-all flex-shrink-0"
              >
                전체적용
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
