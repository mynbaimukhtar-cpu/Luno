import React, { useState } from "react";
import {
  X,
  Video,
  Sparkles,
  Loader2,
  Download,
  Film,
  Clock,
  Music,
  Check,
  ChevronLeft,
  ChevronRight,
} from "lucide-react";
import { VideoProductionPackage } from "../types";
import { downloadTextFile } from "../utils/exportUtils";

interface VideoStudioModalProps {
  isOpen: boolean;
  onClose: () => void;
  onInsertVideoToChat: (videoPkg: VideoProductionPackage) => void;
}

export const VideoStudioModal: React.FC<VideoStudioModalProps> = ({
  isOpen,
  onClose,
  onInsertVideoToChat,
}) => {
  const [concept, setConcept] = useState("");
  const [targetPlatform, setTargetPlatform] = useState<"youtube" | "reels" | "cinema" | "tutorial">("youtube");
  const [style, setStyle] = useState("Cinematic 4K Documentary");
  const [totalDuration, setTotalDuration] = useState(60);
  const [language, setLanguage] = useState("Kazakh / Russian / English");
  const [isLoading, setIsLoading] = useState(false);
  const [videoPackage, setVideoPackage] = useState<VideoProductionPackage | null>(null);
  const [activeScene, setActiveScene] = useState(0);
  const [error, setError] = useState<string | null>(null);

  if (!isOpen) return null;

  const handleGenerate = async () => {
    if (!concept.trim() || isLoading) return;
    setIsLoading(true);
    setError(null);

    try {
      const res = await fetch("/api/generate-video-package", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          concept: concept.trim(),
          targetPlatform,
          style,
          totalDuration,
          language,
        }),
      });

      const data = await res.json();
      if (!res.ok || data.error) {
        throw new Error(data.error?.message || "Failed to generate video package");
      }

      setVideoPackage(data);
      setActiveScene(0);
    } catch (err: any) {
      console.error(err);
      setError(err.message || "Failed to generate video production package.");
    } finally {
      setIsLoading(false);
    }
  };

  const handleExport = () => {
    if (videoPackage) {
      downloadTextFile(
        videoPackage.title || "Video_Production_Package",
        JSON.stringify(videoPackage, null, 2),
        "json"
      );
    }
  };

  const handleAttachToChat = () => {
    if (videoPackage) {
      onInsertVideoToChat(videoPackage);
      onClose();
    }
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4 overflow-y-auto">
      <div className="w-full max-w-3xl bg-[#FDFDFC] dark:bg-[#141413] rounded-3xl border border-[#ECECE8] dark:border-[#2E2E2A] shadow-2xl overflow-hidden my-8">
        {/* Header */}
        <div className="p-5 border-b border-[#ECECE8] dark:border-[#2E2E2A] flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-amber-500/10 flex items-center justify-center text-amber-600 dark:text-amber-400">
              <Video className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-base font-bold text-[#1A1A1A] dark:text-[#F7F7F5]">
                Video & Storyboard Studio
              </h2>
              <p className="text-xs text-[#7A7A75] dark:text-[#A0A09A]">
                End-to-end video director package: scripts, visual prompts & timing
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
          {/* Concept Input */}
          <div className="space-y-1.5">
            <label className="text-xs font-bold text-[#1A1A1A] dark:text-[#F7F7F5]">
              Video Concept or Story Idea
            </label>
            <textarea
              rows={2}
              value={concept}
              onChange={(e) => setConcept(e.target.value)}
              placeholder="e.g. 'How to make authentic Kazakh Beshbarmak in 60s with cinematic closeups and energetic music'"
              className="w-full p-3 rounded-2xl bg-[#F7F7F5] dark:bg-[#1C1C1A] border border-[#ECECE8] dark:border-[#2E2E2A] text-sm text-[#1A1A1A] dark:text-[#F7F7F5] placeholder-[#A0A09A] focus:outline-none focus:border-amber-500"
            />
          </div>

          {/* Config Grid */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div className="space-y-1.5">
              <label className="text-xs font-bold text-[#1A1A1A] dark:text-[#F7F7F5]">
                Platform
              </label>
              <select
                value={targetPlatform}
                onChange={(e) => setTargetPlatform(e.target.value as any)}
                className="w-full p-2.5 rounded-xl bg-[#F7F7F5] dark:bg-[#1C1C1A] border border-[#ECECE8] dark:border-[#2E2E2A] text-xs font-medium text-[#1A1A1A] dark:text-[#F7F7F5] focus:outline-none"
              >
                <option value="youtube">YouTube (16:9 Landscape)</option>
                <option value="reels">TikTok / Reels / Shorts (9:16)</option>
                <option value="cinema">Cinematic Film (21:9 Widescreen)</option>
                <option value="tutorial">Educational Tutorial</option>
              </select>
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-bold text-[#1A1A1A] dark:text-[#F7F7F5]">
                Target Duration
              </label>
              <select
                value={totalDuration}
                onChange={(e) => setTotalDuration(Number(e.target.value))}
                className="w-full p-2.5 rounded-xl bg-[#F7F7F5] dark:bg-[#1C1C1A] border border-[#ECECE8] dark:border-[#2E2E2A] text-xs font-medium text-[#1A1A1A] dark:text-[#F7F7F5] focus:outline-none"
              >
                <option value={30}>30 Seconds (Fast Short)</option>
                <option value={60}>60 Seconds (Standard Reel)</option>
                <option value={120}>2 Minutes (Detailed Explainer)</option>
                <option value={300}>5 Minutes (Full YouTube Video)</option>
              </select>
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-bold text-[#1A1A1A] dark:text-[#F7F7F5]">
                Visual Style
              </label>
              <input
                type="text"
                value={style}
                onChange={(e) => setStyle(e.target.value)}
                placeholder="e.g. Cinematic 4K, Cyberpunk, 3D Animation"
                className="w-full p-2.5 rounded-xl bg-[#F7F7F5] dark:bg-[#1C1C1A] border border-[#ECECE8] dark:border-[#2E2E2A] text-xs font-medium text-[#1A1A1A] dark:text-[#F7F7F5] placeholder-[#A0A09A] focus:outline-none"
              />
            </div>
          </div>

          {error && (
            <div className="p-3 rounded-xl bg-rose-50 dark:bg-rose-950/30 border border-rose-200 dark:border-rose-900/40 text-xs text-rose-700 dark:text-rose-300">
              {error}
            </div>
          )}

          {/* Generated Package Preview */}
          {videoPackage && (
            <div className="p-4 rounded-2xl bg-[#F7F7F5] dark:bg-[#1C1C1A] text-[#1A1A1A] dark:text-[#F7F7F5] border border-[#ECECE8] dark:border-[#2E2E2A] space-y-4">
              <div className="flex items-center justify-between border-b border-[#ECECE8] dark:border-[#2E2E2A] pb-3">
                <div>
                  <h3 className="text-sm font-bold">{videoPackage.title}</h3>
                  <p className="text-xs text-amber-600 dark:text-amber-400">
                    {videoPackage.scenes.length} Scenes • ~{videoPackage.totalDurationSeconds}s • {videoPackage.aspectRatio}
                  </p>
                </div>

                <div className="flex items-center gap-2">
                  <button
                    onClick={handleExport}
                    className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-white dark:bg-[#232320] border border-[#ECECE8] dark:border-[#2E2E2A] hover:bg-[#F7F7F5] text-[#1A1A1A] dark:text-[#F7F7F5] text-xs font-semibold"
                  >
                    <Download className="w-3.5 h-3.5" />
                    <span>Save JSON</span>
                  </button>

                  <button
                    onClick={handleAttachToChat}
                    className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-amber-600 hover:bg-amber-700 text-white text-xs font-bold shadow-xs"
                  >
                    <Check className="w-3.5 h-3.5" />
                    <span>Insert to Chat</span>
                  </button>
                </div>
              </div>

              {/* Active Scene Display */}
              {videoPackage.scenes[activeScene] && (
                <div className="p-4 rounded-xl bg-white dark:bg-[#232320] border border-[#ECECE8] dark:border-[#2E2E2A] space-y-2.5">
                  <div className="flex items-center justify-between text-amber-600 dark:text-amber-400 font-bold text-xs">
                    <span>Scene #{videoPackage.scenes[activeScene].sceneNumber}</span>
                    <span>⏱️ {videoPackage.scenes[activeScene].durationSeconds} seconds</span>
                  </div>

                  <div>
                    <span className="text-[11px] font-bold text-[#7A7A75] dark:text-[#A0A09A] uppercase">Visual Shot:</span>
                    <p className="text-xs text-[#1A1A1A] dark:text-[#F7F7F5] mt-0.5">
                      {videoPackage.scenes[activeScene].visualDescription}
                    </p>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs">
                    <div className="p-2 rounded-lg bg-[#F7F7F5] dark:bg-[#1C1C1A] border border-[#ECECE8] dark:border-[#2E2E2A]">
                      <span className="text-[10px] font-bold text-[#7A7A75] dark:text-[#A0A09A] uppercase">Camera Movement:</span>
                      <p className="text-[#5A5A55] dark:text-[#A0A09A] text-[11px] mt-0.5">
                        {videoPackage.scenes[activeScene].cameraMovement}
                      </p>
                    </div>
                    <div className="p-2 rounded-lg bg-[#F7F7F5] dark:bg-[#1C1C1A] border border-[#ECECE8] dark:border-[#2E2E2A]">
                      <span className="text-[10px] font-bold text-[#7A7A75] dark:text-[#A0A09A] uppercase">Voiceover / Narration:</span>
                      <p className="text-[#5A5A55] dark:text-[#A0A09A] text-[11px] mt-0.5">
                        {videoPackage.scenes[activeScene].narrationVoiceover}
                      </p>
                    </div>
                  </div>

                  <div className="p-2.5 rounded-lg bg-[#F7F7F5] dark:bg-[#1C1C1A] border border-[#ECECE8] dark:border-[#2E2E2A] text-[11px] font-mono text-[#FF6B35]">
                    <span className="text-[#7A7A75] dark:text-[#A0A09A] font-sans font-bold">Video AI Prompt:</span>{" "}
                    {videoPackage.scenes[activeScene].videoPrompt}
                  </div>
                </div>
              )}

              {/* Scene Carousel Switcher */}
              <div className="flex items-center justify-between pt-1">
                <button
                  disabled={activeScene === 0}
                  onClick={() => setActiveScene((p) => Math.max(0, p - 1))}
                  className="flex items-center gap-1 px-3 py-1 rounded-lg bg-white dark:bg-[#232320] hover:bg-[#ECECE8] dark:hover:bg-[#2E2E2A] border border-[#ECECE8] dark:border-[#2E2E2A] disabled:opacity-30 text-xs"
                >
                  <ChevronLeft className="w-3.5 h-3.5" />
                  <span>Prev Scene</span>
                </button>
                <span className="text-xs font-mono text-amber-600 dark:text-amber-400">
                  Scene {activeScene + 1} of {videoPackage.scenes.length}
                </span>
                <button
                  disabled={activeScene === videoPackage.scenes.length - 1}
                  onClick={() =>
                    setActiveScene((p) =>
                      Math.min(videoPackage.scenes.length - 1, p + 1)
                    )
                  }
                  className="flex items-center gap-1 px-3 py-1 rounded-lg bg-white dark:bg-[#232320] hover:bg-[#ECECE8] dark:hover:bg-[#2E2E2A] border border-[#ECECE8] dark:border-[#2E2E2A] disabled:opacity-30 text-xs"
                >
                  <span>Next Scene</span>
                  <ChevronRight className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          )}

          {/* Generate Button */}
          <button
            type="button"
            disabled={!concept.trim() || isLoading}
            onClick={handleGenerate}
            className="w-full py-3 px-4 rounded-2xl bg-amber-600 hover:bg-amber-700 disabled:opacity-40 text-white font-bold text-sm shadow-xs flex items-center justify-center gap-2 transition-all hover:scale-[1.01] active:scale-[0.99]"
          >
            {isLoading ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" />
                <span>Directing Scenes with Gemini...</span>
              </>
            ) : (
              <>
                <Film className="w-4 h-4" />
                <span>Create Video Storyboard Package</span>
              </>
            )}
          </button>
        </div>
      </div>
    </div>
  );
};
