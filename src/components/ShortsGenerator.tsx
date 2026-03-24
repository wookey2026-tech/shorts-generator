"use client";

import React, { useState, useCallback, useMemo } from "react";
import dynamic from "next/dynamic";
import type { TemplateId } from "@/remotion/types";

const VideoPreview = dynamic(() => import("./VideoPreview"), { ssr: false });

type SlideInput = {
  image: File | null;
  imagePreview: string;
  text: string;
};

const TEMPLATES: { id: TemplateId; name: string; desc: string; color: string }[] = [
  { id: "capcut-bold", name: "CapCut Bold", desc: "굵은 텍스트 + 줌 효과", color: "from-pink-500 to-rose-500" },
  { id: "canva-clean", name: "Canva Clean", desc: "깔끔한 미니멀 스타일", color: "from-indigo-500 to-purple-500" },
  { id: "news-flash", name: "News Flash", desc: "뉴스 속보 스타일", color: "from-red-500 to-orange-500" },
];

const EMPTY_SLIDES: SlideInput[] = Array.from({ length: 5 }, () => ({
  image: null,
  imagePreview: "",
  text: "",
}));

export function ShortsGenerator() {
  const [slides, setSlides] = useState<SlideInput[]>(EMPTY_SLIDES);
  const [template, setTemplate] = useState<TemplateId>("capcut-bold");
  const [rendering, setRendering] = useState(false);
  const [progress, setProgress] = useState(0);
  const [error, setError] = useState("");

  const updateSlide = useCallback((index: number, field: keyof SlideInput, value: unknown) => {
    setSlides((prev) => {
      const next = [...prev];
      next[index] = { ...next[index], [field]: value };
      return next;
    });
  }, []);

  const handleImageChange = useCallback(
    (index: number, file: File | null) => {
      if (!file) return;
      const preview = URL.createObjectURL(file);
      setSlides((prev) => {
        const next = [...prev];
        next[index] = { ...next[index], image: file, imagePreview: preview };
        return next;
      });
    },
    []
  );

  const handleDrop = useCallback(
    (index: number, e: React.DragEvent) => {
      e.preventDefault();
      const file = e.dataTransfer.files[0];
      if (file?.type.startsWith("image/")) {
        handleImageChange(index, file);
      }
    },
    [handleImageChange]
  );

  const previewSlides = useMemo(
    () =>
      slides.map((s) => ({
        imageUrl: s.imagePreview,
        text: s.text || "텍스트를 입력하세요",
        durationSec: 3,
      })),
    [slides]
  );

  const hasContent = slides.some((s) => s.text.trim() || s.image);

  const handleRender = async () => {
    setRendering(true);
    setProgress(0);
    setError("");

    try {
      // Upload images first
      const formData = new FormData();
      slides.forEach((s, i) => {
        if (s.image) formData.append(`image_${i}`, s.image);
      });
      formData.append("template", template);
      formData.append(
        "slides",
        JSON.stringify(
          slides.map((s, i) => ({
            text: s.text || `장면 ${i + 1}`,
            hasImage: !!s.image,
            durationSec: 3,
          }))
        )
      );

      const res = await fetch("/api/render", {
        method: "POST",
        body: formData,
      });

      if (!res.ok) {
        const errData = await res.json();
        throw new Error(errData.error || "렌더링 실패");
      }

      // Download the video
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
        {/* Left: Input panel */}
        <div className="space-y-6">
          {/* Template selector */}
          <section>
            <h2 className="text-sm font-semibold text-gray-400 uppercase tracking-wider mb-3">
              템플릿 선택
            </h2>
            <div className="grid grid-cols-3 gap-3">
              {TEMPLATES.map((t) => (
                <button
                  key={t.id}
                  onClick={() => setTemplate(t.id)}
                  className={`p-4 rounded-xl border-2 transition-all text-left ${
                    template === t.id
                      ? "border-indigo-500 bg-indigo-500/10"
                      : "border-gray-700 bg-gray-800/50 hover:border-gray-600"
                  }`}
                >
                  <div className={`w-8 h-2 rounded bg-gradient-to-r ${t.color} mb-3`} />
                  <div className="text-sm font-bold text-white">{t.name}</div>
                  <div className="text-xs text-gray-400 mt-1">{t.desc}</div>
                </button>
              ))}
            </div>
          </section>

          {/* Slides input */}
          <section>
            <h2 className="text-sm font-semibold text-gray-400 uppercase tracking-wider mb-3">
              슬라이드 ({slides.filter((s) => s.text.trim() || s.image).length}/5)
            </h2>
            <div className="space-y-3">
              {slides.map((slide, i) => (
                <div key={i} className="flex gap-3 bg-gray-800/50 rounded-xl p-4 border border-gray-700">
                  {/* Image upload */}
                  <div
                    className={`drop-zone w-24 h-24 flex-shrink-0 flex items-center justify-center rounded-lg overflow-hidden ${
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
                      <img
                        src={slide.imagePreview}
                        alt={`Slide ${i + 1}`}
                        className="w-full h-full object-cover"
                      />
                    ) : (
                      <div className="text-gray-500 text-xs text-center">
                        <div className="text-2xl mb-1">+</div>
                        이미지
                      </div>
                    )}
                  </div>

                  {/* Text input */}
                  <div className="flex-1 flex flex-col">
                    <div className="text-xs text-gray-500 mb-1">장면 {i + 1}</div>
                    <textarea
                      value={slide.text}
                      onChange={(e) => updateSlide(i, "text", e.target.value)}
                      placeholder="자막 텍스트를 입력하세요..."
                      className="flex-1 bg-gray-900 border border-gray-700 rounded-lg px-3 py-2 text-sm text-white placeholder-gray-600 resize-none focus:outline-none focus:border-indigo-500 transition-colors"
                      rows={2}
                    />
                  </div>
                </div>
              ))}
            </div>
          </section>

          {/* Render button */}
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
              "MP4 영상 생성"
            )}
          </button>

          {error && (
            <div className="bg-red-500/10 border border-red-500/30 text-red-400 rounded-lg p-3 text-sm">
              {error}
            </div>
          )}
        </div>

        {/* Right: Preview */}
        <div className="lg:sticky lg:top-24 lg:self-start">
          <h2 className="text-sm font-semibold text-gray-400 uppercase tracking-wider mb-3">
            미리보기
          </h2>
          <div className="bg-gray-800/50 rounded-xl border border-gray-700 overflow-hidden">
            <VideoPreview slides={previewSlides} template={template} />
          </div>
          <p className="text-xs text-gray-600 mt-2 text-center">
            1080 x 1920 (9:16) &bull; 30fps
          </p>
        </div>
      </div>
    </div>
  );
}
