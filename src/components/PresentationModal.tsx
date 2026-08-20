import React, { useState } from "react";
import {
  X,
  Presentation,
  Download,
  Sparkles,
  Loader2,
  ChevronLeft,
  ChevronRight,
  Layers,
  Check,
} from "lucide-react";
import { PresentationPackage } from "../types";
import { downloadPresentationPPTX } from "../utils/exportUtils";

interface PresentationModalProps {
  isOpen: boolean;
  onClose: () => void;
  onInsertPresentationToChat: (pres: PresentationPackage) => void;
}

export const PresentationModal: React.FC<PresentationModalProps> = ({
  isOpen,
  onClose,
  onInsertPresentationToChat,
}) => {
  const [topic, setTopic] = useState("");
  const [slideCount, setSlideCount] = useState(6);
  const [style, setStyle] = useState<"modern" | "corporate" | "creative" | "minimal">("modern");
  const [language, setLanguage] = useState("Kazakh");
  const [audience, setAudience] = useState("General Public / Students");
  const [isLoading, setIsLoading] = useState(false);
  const [presentation, setPresentation] = useState<PresentationPackage | null>(null);
  const [activeSlide, setActiveSlide] = useState(0);
  const [error, setError] = useState<string | null>(null);

  if (!isOpen) return null;

  const handleGenerate = async () => {
    if (!topic.trim() || isLoading) return;
    setIsLoading(true);
    setError(null);

    try {
      const res = await fetch("/api/generate-presentation", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          topic: topic.trim(),
          slideCount,
          style,
          language,
          audience,
        }),
      });

      const data = await res.json();
      if (!res.ok || data.error) {
        throw new Error(data.error?.message || "Failed to generate presentation");
      }

      setPresentation(data);
      setActiveSlide(0);
    } catch (err: any) {
      console.error(err);
      setError(err.message || "Failed to generate presentation.");
    } finally {
      setIsLoading(false);
    }
  };

  const handleDownloadPPTX = async () => {
    if (presentation) {
      await downloadPresentationPPTX(presentation);
    }
  };

  const handleAttachToChat = () => {
    if (presentation) {
      onInsertPresentationToChat(presentation);
      onClose();
    }
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4 overflow-y-auto">
      <div className="w-full max-w-3xl bg-[#FDFDFC] dark:bg-[#141413] rounded-3xl border border-[#ECECE8] dark:border-[#2E2E2A] shadow-2xl overflow-hidden my-8">
        {/* Header */}
        <div className="p-5 border-b border-[#ECECE8] dark:border-[#2E2E2A] flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-emerald-500/10 flex items-center justify-center text-emerald-600 dark:text-emerald-400">
              <Presentation className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-base font-bold text-[#1A1A1A] dark:text-[#F7F7F5]">
                Slide & Presentation Creator
              </h2>
              <p className="text-xs text-[#7A7A75] dark:text-[#A0A09A]">
                Generate complete presentation decks and export actual .pptx files
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-xl text-[#A0A09A] hover:text-[#1A1A1A] dark:hover:text-[#F7F7F5] hover:bg-[#F7F7F5] dark:hover:bg-[#1C1C1A] transition"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Body */}
        <div className="p-6 space-y-5 max-h-[75vh] overflow-y-auto">
          {/* Topic Input */}
          <div className="space-y-1.5">
            <label className="text-xs font-bold text-[#1A1A1A] dark:text-[#F7F7F5]">
              Presentation Topic or Key Idea
            </label>
            <input
              type="text"
              value={topic}
              onChange={(e) => setTopic(e.target.value)}
              placeholder="e.g. 'Жасанды Интеллект және Болашақ Мамандықтар 2026' or 'Startup Pitch: AI Logistics'"
              className="w-full p-3 rounded-2xl bg-[#F7F7F5] dark:bg-[#1C1C1A] border border-[#ECECE8] dark:border-[#2E2E2A] text-sm text-[#1A1A1A] dark:text-[#F7F7F5] placeholder-[#A0A09A] focus:outline-none focus:border-emerald-500"
            />
          </div>

          {/* Settings Grid */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            {/* Slide Count */}
            <div className="space-y-1.5">
              <label className="text-xs font-bold text-[#1A1A1A] dark:text-[#F7F7F5]">
                Slide Count
              </label>
              <select
                value={slideCount}
                onChange={(e) => setSlideCount(Number(e.target.value))}
                className="w-full p-2.5 rounded-xl bg-[#F7F7F5] dark:bg-[#1C1C1A] border border-[#ECECE8] dark:border-[#2E2E2A] text-xs font-medium text-[#1A1A1A] dark:text-[#F7F7F5] focus:outline-none"
              >
                <option value={4}>4 Slides (Executive Summary)</option>
                <option value={6}>6 Slides (Standard Pitch)</option>
                <option value={8}>8 Slides (Detailed Report)</option>
                <option value={10}>10 Slides (Comprehensive Project)</option>
              </select>
            </div>

            {/* Language */}
            <div className="space-y-1.5">
              <label className="text-xs font-bold text-[#1A1A1A] dark:text-[#F7F7F5]">
                Language
              </label>
              <select
                value={language}
                onChange={(e) => setLanguage(e.target.value)}
                className="w-full p-2.5 rounded-xl bg-[#F7F7F5] dark:bg-[#1C1C1A] border border-[#ECECE8] dark:border-[#2E2E2A] text-xs font-medium text-[#1A1A1A] dark:text-[#F7F7F5] focus:outline-none"
              >
                <option value="Kazakh">Қазақша (Kazakh)</option>
                <option value="Russian">Русский (Russian)</option>
                <option value="English">English</option>
                <option value="Turkish">Türkçe (Turkish)</option>
              </select>
            </div>

            {/* Visual Style */}
            <div className="space-y-1.5">
              <label className="text-xs font-bold text-[#1A1A1A] dark:text-[#F7F7F5]">
                Theme Style
              </label>
              <select
                value={style}
                onChange={(e) => setStyle(e.target.value as any)}
                className="w-full p-2.5 rounded-xl bg-[#F7F7F5] dark:bg-[#1C1C1A] border border-[#ECECE8] dark:border-[#2E2E2A] text-xs font-medium text-[#1A1A1A] dark:text-[#F7F7F5] focus:outline-none"
              >
                <option value="modern">Modern Minimalist</option>
                <option value="corporate">Corporate Clean</option>
                <option value="creative">Creative Dynamic</option>
                <option value="minimal">Minimalist Light</option>
              </select>
            </div>
          </div>

          {error && (
            <div className="p-3 rounded-xl bg-rose-50 dark:bg-rose-950/30 border border-rose-200 dark:border-rose-900/40 text-xs text-rose-700 dark:text-rose-300">
              {error}
            </div>
          )}

          {/* Generated Deck Preview */}
          {presentation && presentation.slides.length > 0 && (
            <div className="p-4 rounded-2xl bg-[#F7F7F5] dark:bg-[#1C1C1A] text-[#1A1A1A] dark:text-[#F7F7F5] border border-[#ECECE8] dark:border-[#2E2E2A] space-y-3">
              <div className="flex items-center justify-between border-b border-[#ECECE8] dark:border-[#2E2E2A] pb-3">
                <div>
                  <h3 className="text-sm font-bold">{presentation.topic}</h3>
                  <p className="text-xs text-emerald-600 dark:text-emerald-400">
                    Slide {activeSlide + 1} of {presentation.slides.length}
                  </p>
                </div>

                <div className="flex items-center gap-2">
                  <button
                    onClick={handleDownloadPPTX}
                    className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold shadow-xs transition"
                  >
                    <Download className="w-3.5 h-3.5" />
                    <span>Download .pptx</span>
                  </button>

                  <button
                    onClick={handleAttachToChat}
                    className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-white dark:bg-[#232320] hover:bg-[#F7F7F5] text-[#1A1A1A] dark:text-[#F7F7F5] border border-[#ECECE8] dark:border-[#2E2E2A] text-xs font-semibold"
                  >
                    <Check className="w-3.5 h-3.5 text-emerald-500" />
                    <span>Insert to Chat</span>
                  </button>
                </div>
              </div>

              {/* Current Slide Display */}
              {presentation.slides[activeSlide] && (
                <div className="p-5 rounded-xl bg-white dark:bg-[#232320] border border-[#ECECE8] dark:border-[#2E2E2A] space-y-3 min-h-[180px]">
                  <h4 className="text-base font-bold text-[#1A1A1A] dark:text-[#F7F7F5]">
                    {presentation.slides[activeSlide].title}
                  </h4>
                  {presentation.slides[activeSlide].subtitle && (
                    <p className="text-xs text-[#FF6B35]">
                      {presentation.slides[activeSlide].subtitle}
                    </p>
                  )}
                  {presentation.slides[activeSlide].keyMetric && (
                    <div className="inline-block px-2.5 py-1 rounded-lg bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 text-xs font-bold">
                      ⭐ {presentation.slides[activeSlide].keyMetric}
                    </div>
                  )}
                  <ul className="space-y-1.5 text-xs text-[#5A5A55] dark:text-[#A0A09A] list-disc list-inside">
                    {presentation.slides[activeSlide].bullets.map((b, i) => (
                      <li key={i} className="leading-relaxed">
                        {b}
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              {/* Navigation Carousel */}
              <div className="flex items-center justify-between pt-2 border-t border-[#ECECE8] dark:border-[#2E2E2A]">
                <button
                  disabled={activeSlide === 0}
                  onClick={() => setActiveSlide((prev) => Math.max(0, prev - 1))}
                  className="flex items-center gap-1 px-3 py-1 rounded-lg bg-white dark:bg-[#232320] hover:bg-[#ECECE8] dark:hover:bg-[#2E2E2A] disabled:opacity-30 text-xs"
                >
                  <ChevronLeft className="w-3.5 h-3.5" />
                  <span>Previous</span>
                </button>

                <div className="flex items-center gap-1">
                  {presentation.slides.map((_, idx) => (
                    <button
                      key={idx}
                      onClick={() => setActiveSlide(idx)}
                      className={`w-2.5 h-2.5 rounded-full ${
                        idx === activeSlide ? "bg-emerald-500 scale-125" : "bg-[#ECECE8] dark:bg-[#2E2E2A]"
                      }`}
                    />
                  ))}
                </div>

                <button
                  disabled={activeSlide === presentation.slides.length - 1}
                  onClick={() =>
                    setActiveSlide((prev) =>
                      Math.min(presentation.slides.length - 1, prev + 1)
                    )
                  }
                  className="flex items-center gap-1 px-3 py-1 rounded-lg bg-white dark:bg-[#232320] hover:bg-[#ECECE8] dark:hover:bg-[#2E2E2A] disabled:opacity-30 text-xs"
                >
                  <span>Next</span>
                  <ChevronRight className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          )}

          {/* Generate Button */}
          <button
            type="button"
            disabled={!topic.trim() || isLoading}
            onClick={handleGenerate}
            className="w-full py-3 px-4 rounded-2xl bg-emerald-600 hover:bg-emerald-700 disabled:opacity-40 text-white font-bold text-sm shadow-xs flex items-center justify-center gap-2 transition-all hover:scale-[1.01] active:scale-[0.99]"
          >
            {isLoading ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" />
                <span>Designing Deck with Gemini...</span>
              </>
            ) : (
              <>
                <Sparkles className="w-4 h-4" />
                <span>Create Presentation Deck</span>
              </>
            )}
          </button>
        </div>
      </div>
    </div>
  );
};
