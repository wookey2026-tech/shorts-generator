"use client";

import React, { useState, useCallback, useMemo } from "react";
import dynamic from "next/dynamic";
import type { TemplateId, SubtitleStyle } from "@/remotion/types";
import { detectCameraPreset } from "@/lib/camera-detect";

const VideoPreview = dynamic(() => import("./VideoPreview"), { ssr: false });

type SlideInput = {
  image: File | null;
  imagePreview: string;
  prompt: string;
  subtitle: string;
  durationSec: number;
};

const TEMPLATES: { id: TemplateId; name: string; desc: string; color: string }[] = [
  { id: "capcut-bold", name: "CapCut Bold", desc: "굵은 자막 + 줌", color: "from-pink-500 to-rose-500" },
  { id: "canva-clean", name: "Canva Clean", desc: "미니멀 깔끔", color: "from-indigo-500 to-purple-500" },
  { id: "news-flash", name: "News Flash", desc: "뉴스 속보", color: "from-red-500 to-orange-500" },
  { id: "cinematic", name: "Cinematic", desc: "레터박스 영화풍", color: "from-gray-600 to-gray-800" },
  { id: "full-text", name: "Full Text", desc: "텍스트 중심 그라데이션", color: "from-violet-500 to-fuchsia-500" },
  { id: "split-screen", name: "Split Screen", desc: "상하 분할", color: "from-blue-500 to-cyan-500" },
  { id: "polaroid", name: "Polaroid", desc: "폴라로이드 사진", color: "from-amber-400 to-orange-400" },
  { id: "retro-vhs", name: "Retro VHS", desc: "레트로 VHS 감성", color: "from-purple-600 to-pink-600" },
  { id: "magazine", name: "Magazine", desc: "매거진 에디토리얼", color: "from-yellow-500 to-amber-600" },
  { id: "gradient-wave", name: "Gradient Wave", desc: "컬러풀 웨이브", color: "from-green-400 to-cyan-500" },
];

const SUBTITLE_STYLES: { id: SubtitleStyle; name: string; desc: string }[] = [
  { id: "snap", name: "Snap", desc: "즉시 등장 (캡컷 기본)" },
  { id: "typing", name: "Typing", desc: "타자기 효과" },
  { id: "bounce", name: "Bounce", desc: "단어별 바운스" },
  { id: "highlight", name: "Highlight", desc: "단어별 하이라이트" },
  { id: "fade", name: "Fade", desc: "부드러운 페이드" },
];

const CAMERA_KEYWORDS = ["줌인", "줌아웃", "클로즈업", "와이드", "팬 왼쪽", "팬 오른쪽", "틸트 업", "틸트 다운", "시네마틱", "패럴랙스", "회전", "정적", "close-up", "wide", "pan left", "pan right", "tilt up", "tilt down", "cinematic", "parallax", "rotate", "static"];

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
}));

export function ShortsGenerator() {
  const [slides, setSlides] = useState<SlideInput[]>(EMPTY_SLIDES);
  const [template, setTemplate] = useState<TemplateId>("capcut-bold");
  const [subtitleStyle, setSubtitleStyle] = useState<SubtitleStyle>("snap");
  const [rendering, setRendering] = useState(false);
  const [progress, setProgress] = useState(0);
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

  const handlePromptChange = useCallback((index: number, prompt: string) => {
    setSlides((prev) => {
      const next = [...prev];
      const autoSubtitle = extractSubtitleFromPrompt(prompt);
      next[index] = {
        ...next[index],
        prompt,
        subtitle: next[index].subtitle === "" || next[index].subtitle === extractSubtitleFromPrompt(next[index].prompt)
          ? autoSubtitle
          : next[index].subtitle,
      };
      return next;
    });
  }, []);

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

  const handleDrop = useCallback((index: number, e: React.DragEvent) => {
    e.preventDefault();
    const file = e.dataTransfer.files[0];
    if (file?.type.startsWith("image/")) handleImageChange(index, file);
  }, [handleImageChange]);

  const previewSlides = useMemo(
    () => slides.map((s) => ({
      imageUrl: s.imagePreview,
      text: s.subtitle || s.prompt || "텍스트를 입력하세요",
      prompt: s.prompt,
      durationSec: s.durationSec,
    })),
    [slides]
  );

  const hasContent = slides.some((s) => s.prompt.trim() || s.subtitle.trim() || s.image);
  const totalDuration = slides.reduce((acc, s) => acc + s.durationSec, 0);

  const handleRender = async () => {
    setRendering(true);
    setProgress(0);
    setError("");
    try {
      const formData = new FormData();
      slides.forEach((s, i) => {
        if (s.image) formData.append(`image_${i}`, s.image);
      });
      formData.append("template", template);
      formData.append("subtitleStyle", subtitleStyle);
      formData.append("slides", JSON.stringify(
        slides.map((s, i) => ({
          text: s.subtitle || s.prompt || `장면 ${i + 1}`,
          prompt: s.prompt,
          hasImage: !!s.image,
          durationSec: s.durationSec,
        }))
      ));

      const res = await fetch("/api/render", { method: "POST", body: formData });
      if (!res.ok) {
        const errData = await res.json();
        throw new Error(errData.error || "렌더링 실패");
      }
      const blob = await res.blob();
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `shorts_${Date.now()}.mp4`;
      a.click();
      URL.revokeObjectURL(url);
      setProgress(100);
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "알 수 없는 오류");
    } finally {
      setRendering(false);
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-6 py-8">
      <div className="grid grid-cols-1 lg:grid-cols-[1fr_380px] gap-8">
        {/* Left: Input */}
        <div className="space-y-6">
          {/* Templates */}
          <section>
            <h2 className="text-sm font-semibold text-gray-400 uppercase tracking-wider mb-3">
              템플릿 ({TEMPLATES.length}개)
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

          {/* Subtitle style */}
          <section>
            <h2 className="text-sm font-semibold text-gray-400 uppercase tracking-wider mb-3">
              자막 효과
            </h2>
            <div className="flex gap-2 flex-wrap">
              {SUBTITLE_STYLES.map((s) => (
                <button
                  key={s.id}
                  onClick={() => setSubtitleStyle(s.id)}
                  className={`px-4 py-2 rounded-lg border text-xs font-medium transition-all ${
                    subtitleStyle === s.id
                      ? "border-indigo-500 bg-indigo-500/10 text-indigo-300"
                      : "border-gray-700 bg-gray-800/30 text-gray-400 hover:border-gray-600"
                  }`}
                >
                  <div>{s.name}</div>
                  <div className="text-[10px] text-gray-500">{s.desc}</div>
                </button>
              ))}
            </div>
          </section>

          {/* Slides */}
          <section>
            <div className="flex justify-between items-center mb-3">
              <h2 className="text-sm font-semibold text-gray-400 uppercase tracking-wider">
                슬라이드 ({slides.filter((s) => s.prompt.trim() || s.subtitle.trim() || s.image).length}/5)
              </h2>
              <span className="text-xs text-gray-500">총 {totalDuration}초</span>
            </div>
            <div className="space-y-3">
              {slides.map((slide, i) => {
                const camera = slide.prompt ? detectCameraPreset(slide.prompt) : "ken-burns";
                return (
                  <div key={i} className="bg-gray-800/50 rounded-xl p-4 border border-gray-700 space-y-3">
                    <div className="flex gap-3">
                      {/* Image upload */}
                      <div
                        className={`drop-zone w-20 h-20 flex-shrink-0 flex items-center justify-center rounded-lg overflow-hidden ${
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

                      {/* Prompt + subtitle */}
                      <div className="flex-1 space-y-2">
                        <div className="flex items-center gap-2">
                          <span className="text-xs text-gray-500 w-6">{i + 1}</span>
                          <input
                            value={slide.prompt}
                            onChange={(e) => handlePromptChange(i, e.target.value)}
                            placeholder="프롬프트 (예: 카페 풍경, 클로즈업)"
                            className="flex-1 bg-gray-900 border border-gray-700 rounded-lg px-3 py-1.5 text-sm text-white placeholder-gray-600 focus:outline-none focus:border-indigo-500 transition-colors"
                          />
                        </div>
                        <div className="flex items-center gap-2">
                          <span className="text-xs text-indigo-400 w-6">T</span>
                          <input
                            value={slide.subtitle}
                            onChange={(e) => handleSubtitleChange(i, e.target.value)}
                            placeholder="자막 (프롬프트에서 자동 생성)"
                            className="flex-1 bg-gray-900/50 border border-gray-700/50 rounded-lg px-3 py-1.5 text-sm text-indigo-200 placeholder-gray-600 focus:outline-none focus:border-indigo-500 transition-colors"
                          />
                        </div>
                      </div>
                    </div>

                    {/* Bottom row: duration + detected camera */}
                    <div className="flex items-center gap-3 pl-[92px]">
                      <div className="flex items-center gap-1">
                        <span className="text-[10px] text-gray-500">시간</span>
                        <select
                          value={slide.durationSec}
                          onChange={(e) => handleDurationChange(i, Number(e.target.value))}
                          className="bg-gray-900 border border-gray-700 rounded px-2 py-0.5 text-xs text-gray-300 focus:outline-none"
                        >
                          {[2, 3, 4, 5, 6, 8].map((s) => (
                            <option key={s} value={s}>{s}초</option>
                          ))}
                        </select>
                      </div>
                      {slide.prompt && (
                        <span className="text-[10px] text-gray-500 bg-gray-700/50 px-2 py-0.5 rounded">
                          카메라: {camera}
                        </span>
                      )}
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
                렌더링 중... {progress > 0 ? `${progress}%` : ""}
              </span>
            ) : (
              `MP4 영상 생성 (${totalDuration}초)`
            )}
          </button>

          {error && (
            <div className="bg-red-500/10 border border-red-500/30 text-red-400 rounded-lg p-3 text-sm">{error}</div>
          )}
        </div>

        {/* Right: Preview */}
        <div className="lg:sticky lg:top-24 lg:self-start">
          <h2 className="text-sm font-semibold text-gray-400 uppercase tracking-wider mb-3">미리보기</h2>
          <div className="bg-gray-800/50 rounded-xl border border-gray-700 overflow-hidden">
            <VideoPreview slides={previewSlides} template={template} subtitleStyle={subtitleStyle} />
          </div>
          <p className="text-xs text-gray-600 mt-2 text-center">1080 x 1920 (9:16) &bull; 30fps &bull; {totalDuration}초</p>
        </div>
      </div>
    </div>
  );
}
