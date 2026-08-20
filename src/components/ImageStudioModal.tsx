import React, { useState } from "react";
import {
  X,
  Sparkles,
  Download,
  Image as ImageIcon,
  Wand2,
  Ratio,
  Palette,
  Loader2,
  Check,
} from "lucide-react";
import { GeneratedImage } from "../types";

interface ImageStudioModalProps {
  isOpen: boolean;
  onClose: () => void;
  onInsertImageToChat: (image: GeneratedImage) => void;
}

export const ImageStudioModal: React.FC<ImageStudioModalProps> = ({
  isOpen,
  onClose,
  onInsertImageToChat,
}) => {
  const [prompt, setPrompt] = useState("");
  const [aspectRatio, setAspectRatio] = useState<"1:1" | "16:9" | "9:16" | "4:3">("1:1");
  const [style, setStyle] = useState("photorealistic");
  const [isLoading, setIsLoading] = useState(false);
  const [result, setResult] = useState<GeneratedImage | null>(null);
  const [error, setError] = useState<string | null>(null);

  if (!isOpen) return null;

  const stylePresets = [
    { id: "photorealistic", label: "Realistic 8K", desc: "Cinematic lighting, high detail" },
    { id: "cyberpunk", label: "Cyberpunk", desc: "Neon lights, futuristic glow" },
    { id: "3d-render", label: "3D Pixar Style", desc: "Soft lighting, vibrant 3D character" },
    { id: "anime", label: "Anime / Manga", desc: "Makoto Shinkai style aesthetic" },
    { id: "logo", label: "Minimalist Logo", desc: "Vector graphics, clean emblem" },
    { id: "watercolor", label: "Watercolor", desc: "Artistic paints and soft brushwork" },
  ];

  const handleGenerate = async () => {
    if (!prompt.trim() || isLoading) return;
    setIsLoading(true);
    setError(null);

    try {
      const res = await fetch("/api/generate-image", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          prompt: prompt.trim(),
          aspectRatio,
          style,
        }),
      });

      const data = await res.json();
      if (!res.ok || data.error) {
        throw new Error(data.error?.message || "Failed to generate image");
      }

      if (data.imageUrl) {
        const genImg: GeneratedImage = {
          id: "img_" + Date.now(),
          prompt: prompt.trim(),
          aspectRatio,
          style,
          dataUrl: data.imageUrl,
          createdAt: Date.now(),
          revisedPrompt: data.revisedPrompt,
        };
        setResult(genImg);
      } else {
        throw new Error("Image service returned no image output.");
      }
    } catch (err: any) {
      console.error(err);
      setError(err.message || "Failed to generate image.");
    } finally {
      setIsLoading(false);
    }
  };

  const handleSendToChat = () => {
    if (result) {
      onInsertImageToChat(result);
      onClose();
    }
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4 overflow-y-auto">
      <div className="w-full max-w-2xl bg-[#FDFDFC] dark:bg-[#141413] rounded-3xl border border-[#ECECE8] dark:border-[#2E2E2A] shadow-2xl overflow-hidden my-8">
        {/* Modal Header */}
        <div className="p-5 border-b border-[#ECECE8] dark:border-[#2E2E2A] flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-[#FF6B35]/10 flex items-center justify-center text-[#FF6B35]">
              <ImageIcon className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-base font-bold text-[#1A1A1A] dark:text-[#F7F7F5]">
                LUNO Image Studio
              </h2>
              <p className="text-xs text-[#7A7A75] dark:text-[#A0A09A]">
                Text-to-Image AI generator with aspect ratio controls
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

        {/* Modal Body */}
        <div className="p-6 space-y-5">
          {/* Prompt Input */}
          <div className="space-y-1.5">
            <label className="text-xs font-bold text-[#1A1A1A] dark:text-[#F7F7F5]">
              Image Description / Prompt
            </label>
            <textarea
              rows={3}
              value={prompt}
              onChange={(e) => setPrompt(e.target.value)}
              placeholder="e.g. 'A majestic snow leopard standing on the peak of Alatau mountains at sunset, ultra-detailed 8k photography, volumetric light'"
              className="w-full p-3 rounded-2xl bg-[#F7F7F5] dark:bg-[#1C1C1A] border border-[#ECECE8] dark:border-[#2E2E2A] text-sm text-[#1A1A1A] dark:text-[#F7F7F5] placeholder-[#A0A09A] focus:outline-none focus:border-[#FF6B35] transition"
            />
          </div>

          {/* Aspect Ratio Selector */}
          <div className="space-y-1.5">
            <label className="text-xs font-bold text-[#1A1A1A] dark:text-[#F7F7F5] flex items-center gap-1.5">
              <Ratio className="w-3.5 h-3.5 text-[#FF6B35]" />
              <span>Aspect Ratio</span>
            </label>
            <div className="grid grid-cols-4 gap-2">
              {(["1:1", "16:9", "9:16", "4:3"] as const).map((ratio) => (
                <button
                  key={ratio}
                  type="button"
                  onClick={() => setAspectRatio(ratio)}
                  className={`py-2 px-3 rounded-xl border text-xs font-semibold flex items-center justify-center gap-1.5 transition ${
                    aspectRatio === ratio
                      ? "bg-[#FF6B35] text-white border-[#FF6B35] shadow-xs"
                      : "bg-[#F7F7F5] dark:bg-[#1C1C1A] text-[#5A5A55] dark:text-[#A0A09A] border-[#ECECE8] dark:border-[#2E2E2A] hover:border-[#FF6B35]"
                  }`}
                >
                  <span>{ratio}</span>
                </button>
              ))}
            </div>
          </div>

          {/* Style Presets */}
          <div className="space-y-1.5">
            <label className="text-xs font-bold text-[#1A1A1A] dark:text-[#F7F7F5] flex items-center gap-1.5">
              <Palette className="w-3.5 h-3.5 text-[#FF6B35]" />
              <span>Visual Style</span>
            </label>
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
              {stylePresets.map((item) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setStyle(item.id)}
                  className={`text-left p-2.5 rounded-xl border transition ${
                    style === item.id
                      ? "bg-[#FF6B35]/10 border-[#FF6B35] text-[#FF6B35] font-bold"
                      : "bg-[#F7F7F5] dark:bg-[#1C1C1A] border-[#ECECE8] dark:border-[#2E2E2A] text-[#5A5A55] dark:text-[#A0A09A] hover:border-[#FF6B35]/50 font-medium"
                  }`}
                >
                  <div className="text-xs">{item.label}</div>
                  <div className="text-[10px] text-[#A0A09A] font-normal line-clamp-1">{item.desc}</div>
                </button>
              ))}
            </div>
          </div>

          {/* Error Banner */}
          {error && (
            <div className="p-3 rounded-xl bg-rose-50 dark:bg-rose-950/30 border border-rose-200 dark:border-rose-900/40 text-xs text-rose-700 dark:text-rose-300">
              {error}
            </div>
          )}

          {/* Result Display */}
          {result && (
            <div className="p-4 rounded-2xl bg-[#F7F7F5] dark:bg-[#1C1C1A] border border-[#ECECE8] dark:border-[#2E2E2A] space-y-3">
              <div className="relative rounded-xl overflow-hidden max-h-[300px] flex items-center justify-center bg-black">
                <img
                  src={result.dataUrl}
                  alt={result.prompt}
                  referrerPolicy="no-referrer"
                  className="max-h-[300px] w-auto object-contain rounded-xl"
                />
              </div>
              <div className="flex items-center justify-between gap-2">
                <a
                  href={result.dataUrl}
                  download="LUNO_Generated_Image.png"
                  className="flex items-center gap-1.5 px-3 py-2 rounded-xl bg-white dark:bg-[#232320] border border-[#ECECE8] dark:border-[#2E2E2A] hover:bg-[#F7F7F5] text-xs font-bold text-[#1A1A1A] dark:text-[#F7F7F5] transition"
                >
                  <Download className="w-3.5 h-3.5" />
                  <span>Download Image</span>
                </a>
                <button
                  type="button"
                  onClick={handleSendToChat}
                  className="flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#FF6B35] hover:bg-[#E85924] text-xs font-bold text-white shadow-xs transition"
                >
                  <Check className="w-3.5 h-3.5" />
                  <span>Attach to Current Chat</span>
                </button>
              </div>
            </div>
          )}

          {/* Generate Button */}
          <button
            type="button"
            disabled={!prompt.trim() || isLoading}
            onClick={handleGenerate}
            className="w-full py-3 px-4 rounded-2xl bg-[#FF6B35] hover:bg-[#E85924] disabled:opacity-40 text-white font-bold text-sm shadow-xs flex items-center justify-center gap-2 transition-all hover:scale-[1.01] active:scale-[0.99]"
          >
            {isLoading ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" />
                <span>Generating Image with Gemini...</span>
              </>
            ) : (
              <>
                <Sparkles className="w-4 h-4" />
                <span>Create Image Now</span>
              </>
            )}
          </button>
        </div>
      </div>
    </div>
  );
};
