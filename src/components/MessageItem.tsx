import React, { useState } from "react";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import {
  Sparkles,
  User,
  Copy,
  Check,
  RotateCw,
  Volume2,
  VolumeX,
  Download,
  Presentation,
  Video,
  FileDown,
  AlertCircle,
  ExternalLink,
  ChevronLeft,
  ChevronRight,
  Maximize2,
  FileSpreadsheet,
  FileText,
  Clock,
  Layers,
} from "lucide-react";
import { Message, SlideData, VideoScene } from "../types";
import { downloadPresentationPPTX, downloadPDF, downloadDOCX, downloadSpreadsheet, downloadTextFile } from "../utils/exportUtils";
import { speakText, stopSpeaking } from "../utils/speechUtils";

interface MessageItemProps {
  message: Message;
  isLast: boolean;
  onRegenerate?: () => void;
  onEditPrompt?: (content: string) => void;
}

export const MessageItem: React.FC<MessageItemProps> = ({
  message,
  isLast,
  onRegenerate,
  onEditPrompt,
}) => {
  const [copied, setCopied] = useState(false);
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [activeSlideIndex, setActiveSlideIndex] = useState(0);
  const [activeSceneIndex, setActiveSceneIndex] = useState(0);
  const [selectedImage, setSelectedImage] = useState<string | null>(null);

  const isUser = message.role === "user";

  const handleCopy = (textToCopy?: string) => {
    const text = textToCopy || message.content;
    navigator.clipboard.writeText(text);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleSpeak = () => {
    if (isSpeaking) {
      stopSpeaking();
      setIsSpeaking(false);
    } else {
      setIsSpeaking(true);
      speakText(message.content, "auto", () => {
        setIsSpeaking(false);
      });
    }
  };

  const formattedTime = new Date(message.timestamp).toLocaleTimeString([], {
    hour: "2-digit",
    minute: "2-digit",
  });

  return (
    <div
      className={`py-4 px-4 sm:px-6 transition-colors ${
        isUser
          ? "bg-transparent"
          : "bg-[#F7F7F5]/50 dark:bg-[#1C1C1A]/40 border-y border-[#ECECE8]/80 dark:border-[#2E2E2A]/80"
      }`}
    >
      <div className="max-w-4xl mx-auto flex gap-3 sm:gap-4">
        {/* Avatar */}
        <div className="shrink-0 pt-0.5">
          {isUser ? (
            <div className="w-8 h-8 rounded-xl bg-[#ECECE8] dark:bg-[#2E2E2A] flex items-center justify-center text-[#1A1A1A] dark:text-[#F7F7F5] shadow-xs font-semibold text-xs">
              <User className="w-4 h-4" />
            </div>
          ) : (
            <div className="w-8 h-8 rounded-xl bg-gradient-to-tr from-[#FF6B35] to-[#FF8C42] flex items-center justify-center text-white shadow-xs">
              <Sparkles className="w-4 h-4" />
            </div>
          )}
        </div>

        {/* Message Content Body */}
        <div className="flex-1 min-w-0 space-y-2">
          {/* Header Info */}
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <span className="text-xs font-bold text-[#1A1A1A] dark:text-[#F7F7F5]">
                {isUser ? "You" : "LUNO"}
              </span>
              <span className="text-[10px] text-[#A0A09A] flex items-center gap-1">
                <Clock className="w-2.5 h-2.5" />
                {formattedTime}
              </span>
              {!isUser && message.modelUsed && (
                <span className="text-[9px] px-1.5 py-0.5 rounded-md bg-[#ECECE8] dark:bg-[#2E2E2A] text-[#7A7A75] dark:text-[#A0A09A] font-mono">
                  {message.modelUsed}
                </span>
              )}
            </div>

            {/* Quick Actions */}
            <div className="flex items-center gap-1 opacity-80 hover:opacity-100">
              {!isUser && (
                <button
                  onClick={handleSpeak}
                  title={isSpeaking ? "Stop Speaking" : "Read Aloud"}
                  className={`p-1.5 rounded-lg text-[#7A7A75] hover:text-[#FF6B35] dark:hover:text-[#FF6B35] hover:bg-[#ECECE8] dark:hover:bg-[#2E2E2A] transition ${
                    isSpeaking ? "text-[#FF6B35] bg-[#FF6B35]/10 animate-pulse" : ""
                  }`}
                >
                  {isSpeaking ? <VolumeX className="w-3.5 h-3.5" /> : <Volume2 className="w-3.5 h-3.5" />}
                </button>
              )}

              <button
                onClick={() => handleCopy()}
                title="Copy Message"
                className="p-1.5 rounded-lg text-[#7A7A75] hover:text-[#1A1A1A] dark:hover:text-[#F7F7F5] hover:bg-[#ECECE8] dark:hover:bg-[#2E2E2A] transition"
              >
                {copied ? <Check className="w-3.5 h-3.5 text-emerald-600" /> : <Copy className="w-3.5 h-3.5" />}
              </button>

              {!isUser && isLast && onRegenerate && (
                <button
                  onClick={onRegenerate}
                  title="Regenerate response"
                  className="p-1.5 rounded-lg text-[#7A7A75] hover:text-[#FF6B35] hover:bg-[#ECECE8] dark:hover:bg-[#2E2E2A] transition"
                >
                  <RotateCw className="w-3.5 h-3.5" />
                </button>
              )}
            </div>
          </div>

          {/* User Attachments (if any) */}
          {message.attachments && message.attachments.length > 0 && (
            <div className="flex flex-wrap gap-2 pt-1">
              {message.attachments.map((att) => (
                <div
                  key={att.id}
                  className="flex items-center gap-2 p-1.5 pr-3 rounded-lg bg-[#F7F7F5] dark:bg-[#232320] border border-[#ECECE8] dark:border-[#2E2E2A] text-xs"
                >
                  {att.dataUrl && att.dataUrl.startsWith("data:image") ? (
                    <img
                      src={att.dataUrl}
                      alt={att.name}
                      referrerPolicy="no-referrer"
                      className="w-8 h-8 rounded object-cover"
                    />
                  ) : (
                    <FileText className="w-4 h-4 text-[#FF6B35]" />
                  )}
                  <span className="truncate max-w-[140px] font-medium text-[#1A1A1A] dark:text-[#F7F7F5]">
                    {att.name}
                  </span>
                </div>
              ))}
            </div>
          )}

          {/* Error Message Alert */}
          {message.isError && (
            <div className="p-3.5 rounded-xl bg-rose-50 dark:bg-rose-950/20 border border-rose-200 dark:border-rose-900/40 text-xs text-rose-800 dark:text-rose-200 space-y-1.5">
              <div className="flex items-center gap-2 font-bold text-rose-700 dark:text-rose-300">
                <AlertCircle className="w-4 h-4 shrink-0" />
                <span>Жүйелік хабарлама (System Notice)</span>
              </div>
              <p>{message.errorMessage || message.content}</p>
              {onRegenerate && (
                <div className="pt-1">
                  <button
                    onClick={onRegenerate}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-rose-600 hover:bg-rose-700 text-white font-semibold text-xs shadow-xs transition"
                  >
                    <RotateCw className="w-3.5 h-3.5" />
                    <span>Қайта көру (Retry)</span>
                  </button>
                </div>
              )}
            </div>
          )}

          {/* Markdown Content */}
          {!message.isError && (
            <div className="prose prose-neutral dark:prose-invert max-w-none text-sm text-[#1A1A1A] dark:text-[#F7F7F5] leading-relaxed break-words">
              <ReactMarkdown
                remarkPlugins={[remarkGfm]}
                components={{
                  code({ node, inline, className, children, ...props }: any) {
                    const match = /language-(\w+)/.exec(className || "");
                    const lang = match ? match[1] : "";
                    const codeString = String(children).replace(/\n$/, "");

                    if (!inline && lang) {
                      return <CodeBlock language={lang} code={codeString} />;
                    }
                    return (
                      <code
                        className="px-1.5 py-0.5 rounded-md bg-[#ECECE8] dark:bg-[#2E2E2A] text-[#FF6B35] text-xs font-mono"
                        {...props}
                      >
                        {children}
                      </code>
                    );
                  },
                }}
              >
                {message.content}
              </ReactMarkdown>
            </div>
          )}

          {/* Streaming Cursor */}
          {message.isStreaming && (
            <span className="inline-block w-2 h-4 bg-[#FF6B35] animate-pulse align-middle ml-1" />
          )}

          {/* Generated Images Embed */}
          {message.generatedImages && message.generatedImages.length > 0 && (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-3">
              {message.generatedImages.map((img) => (
                <div
                  key={img.id}
                  className="group relative rounded-2xl overflow-hidden border border-[#ECECE8] dark:border-[#2E2E2A] bg-white dark:bg-[#1C1C1A] shadow-xs"
                >
                  <img
                    src={img.dataUrl}
                    alt={img.prompt}
                    referrerPolicy="no-referrer"
                    className="w-full h-auto object-cover max-h-[360px] cursor-pointer"
                    onClick={() => setSelectedImage(img.dataUrl)}
                  />
                  <div className="p-3 bg-white/95 dark:bg-[#1C1C1A]/95 border-t border-[#ECECE8] dark:border-[#2E2E2A] space-y-1.5">
                    <div className="flex items-center justify-between text-[11px]">
                      <span className="font-semibold text-[#1A1A1A] dark:text-[#F7F7F5] truncate max-w-[200px]">
                        {img.prompt}
                      </span>
                      <span className="px-1.5 py-0.5 rounded-md bg-[#FF6B35]/10 text-[#FF6B35] font-mono text-[10px]">
                        {img.aspectRatio}
                      </span>
                    </div>
                    <div className="flex items-center gap-2 pt-1">
                      <a
                        href={img.dataUrl}
                        download={`LUNO_${Date.now()}.png`}
                        className="flex-1 inline-flex items-center justify-center gap-1.5 py-1.5 px-3 rounded-lg bg-[#FF6B35] hover:bg-[#E85924] text-white text-xs font-semibold shadow-xs transition"
                      >
                        <Download className="w-3.5 h-3.5" />
                        <span>Download PNG</span>
                      </a>
                      <button
                        onClick={() => handleCopy(img.revisedPrompt || img.prompt)}
                        title="Copy Prompt"
                        className="p-1.5 rounded-lg border border-[#ECECE8] dark:border-[#2E2E2A] text-[#7A7A75] hover:text-[#1A1A1A] dark:hover:text-[#F7F7F5] hover:bg-[#F7F7F5] dark:hover:bg-[#232320] transition"
                      >
                        <Copy className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}

          {/* Presentation Slides Embed */}
          {message.presentation && message.presentation.slides.length > 0 && (
            <div className="mt-4 p-4 rounded-2xl bg-white dark:bg-[#1C1C1A] text-[#1A1A1A] dark:text-[#F7F7F5] border border-[#ECECE8] dark:border-[#2E2E2A] shadow-xs space-y-3">
              <div className="flex items-center justify-between border-b border-[#ECECE8] dark:border-[#2E2E2A] pb-3">
                <div className="flex items-center gap-2">
                  <div className="p-1.5 rounded-lg bg-emerald-500/10 text-emerald-600 dark:text-emerald-400">
                    <Presentation className="w-4 h-4" />
                  </div>
                  <div>
                    <h4 className="text-xs font-bold text-[#1A1A1A] dark:text-[#F7F7F5] truncate max-w-[260px] sm:max-w-md">
                      {message.presentation.topic}
                    </h4>
                    <span className="text-[10px] text-[#A0A09A]">
                      Slide {activeSlideIndex + 1} of {message.presentation.slides.length}
                    </span>
                  </div>
                </div>

                <button
                  onClick={() => downloadPresentationPPTX(message.presentation!)}
                  className="flex items-center gap-1.5 py-1.5 px-3 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold shadow-xs transition"
                >
                  <Download className="w-3.5 h-3.5" />
                  <span>Download .PPTX</span>
                </button>
              </div>

              {/* Current Slide Display */}
              {message.presentation.slides[activeSlideIndex] && (
                <SlideViewer slide={message.presentation.slides[activeSlideIndex]} />
              )}

              {/* Slide Navigation Carousel */}
              <div className="flex items-center justify-between pt-2 border-t border-[#ECECE8] dark:border-[#2E2E2A]">
                <button
                  disabled={activeSlideIndex === 0}
                  onClick={() => setActiveSlideIndex((prev) => Math.max(0, prev - 1))}
                  className="flex items-center gap-1 px-2.5 py-1 rounded-lg bg-[#F7F7F5] dark:bg-[#232320] hover:bg-[#ECECE8] dark:hover:bg-[#2E2E2A] disabled:opacity-30 text-xs font-medium"
                >
                  <ChevronLeft className="w-3.5 h-3.5" />
                  <span>Previous</span>
                </button>

                <div className="flex items-center gap-1 overflow-x-auto max-w-[200px] py-1">
                  {message.presentation.slides.map((_, idx) => (
                    <button
                      key={idx}
                      onClick={() => setActiveSlideIndex(idx)}
                      className={`w-2.5 h-2.5 rounded-full transition-all ${
                        idx === activeSlideIndex ? "bg-[#FF6B35] scale-125" : "bg-[#ECECE8] dark:bg-[#2E2E2A] hover:bg-[#A0A09A]"
                      }`}
                    />
                  ))}
                </div>

                <button
                  disabled={activeSlideIndex === message.presentation.slides.length - 1}
                  onClick={() =>
                    setActiveSlideIndex((prev) =>
                      Math.min(message.presentation!.slides.length - 1, prev + 1)
                    )
                  }
                  className="flex items-center gap-1 px-2.5 py-1 rounded-lg bg-[#F7F7F5] dark:bg-[#232320] hover:bg-[#ECECE8] dark:hover:bg-[#2E2E2A] disabled:opacity-30 text-xs font-medium"
                >
                  <span>Next</span>
                  <ChevronRight className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          )}

          {/* Video Production Package Embed */}
          {message.videoPackage && (
            <div className="mt-4 p-4 rounded-2xl bg-white dark:bg-[#1C1C1A] border border-[#ECECE8] dark:border-[#2E2E2A] text-[#1A1A1A] dark:text-[#F7F7F5] shadow-xs space-y-3">
              <div className="flex items-center justify-between border-b border-[#ECECE8] dark:border-[#2E2E2A] pb-3">
                <div className="flex items-center gap-2">
                  <div className="p-1.5 rounded-lg bg-amber-500/10 text-amber-600 dark:text-amber-400">
                    <Video className="w-4 h-4" />
                  </div>
                  <div>
                    <h4 className="text-xs font-bold text-[#1A1A1A] dark:text-[#F7F7F5]">{message.videoPackage.title}</h4>
                    <p className="text-[10px] text-[#A0A09A]">
                      {message.videoPackage.scenes.length} Scenes • ~{message.videoPackage.totalDurationSeconds}s • {message.videoPackage.aspectRatio}
                    </p>
                  </div>
                </div>
                <button
                  onClick={() =>
                    downloadTextFile(
                      message.videoPackage!.title,
                      JSON.stringify(message.videoPackage, null, 2),
                      "json"
                    )
                  }
                  className="flex items-center gap-1.5 py-1.5 px-3 rounded-xl bg-[#F7F7F5] dark:bg-[#232320] hover:bg-[#ECECE8] dark:hover:bg-[#2E2E2A] text-[#1A1A1A] dark:text-[#F7F7F5] text-xs font-semibold border border-[#ECECE8] dark:border-[#2E2E2A]"
                >
                  <Download className="w-3.5 h-3.5" />
                  <span>Export Package</span>
                </button>
              </div>

              {/* Scene Carousel */}
              {message.videoPackage.scenes[activeSceneIndex] && (
                <SceneViewer scene={message.videoPackage.scenes[activeSceneIndex]} />
              )}

              <div className="flex items-center justify-between pt-2 border-t border-[#ECECE8] dark:border-[#2E2E2A]">
                <button
                  disabled={activeSceneIndex === 0}
                  onClick={() => setActiveSceneIndex((prev) => Math.max(0, prev - 1))}
                  className="flex items-center gap-1 px-2.5 py-1 rounded-lg bg-[#F7F7F5] dark:bg-[#232320] hover:bg-[#ECECE8] dark:hover:bg-[#2E2E2A] disabled:opacity-30 text-xs font-medium"
                >
                  <ChevronLeft className="w-3.5 h-3.5" />
                  <span>Prev Scene</span>
                </button>
                <span className="text-xs font-mono text-[#FF6B35]">
                  Scene {activeSceneIndex + 1} / {message.videoPackage.scenes.length}
                </span>
                <button
                  disabled={activeSceneIndex === message.videoPackage.scenes.length - 1}
                  onClick={() =>
                    setActiveSceneIndex((prev) =>
                      Math.min(message.videoPackage!.scenes.length - 1, prev + 1)
                    )
                  }
                  className="flex items-center gap-1 px-2.5 py-1 rounded-lg bg-[#F7F7F5] dark:bg-[#232320] hover:bg-[#ECECE8] dark:hover:bg-[#2E2E2A] disabled:opacity-30 text-xs font-medium"
                >
                  <span>Next Scene</span>
                  <ChevronRight className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Fullscreen Image Preview Modal */}
      {selectedImage && (
        <div
          className="fixed inset-0 z-50 bg-black/90 flex items-center justify-center p-4"
          onClick={() => setSelectedImage(null)}
        >
          <div className="relative max-w-4xl max-h-[90vh]">
            <img
              src={selectedImage}
              alt="Preview"
              referrerPolicy="no-referrer"
              className="max-w-full max-h-[85vh] rounded-xl object-contain shadow-2xl"
            />
            <div className="absolute top-3 right-3 flex items-center gap-2">
              <a
                href={selectedImage}
                download="LUNO_Art.png"
                onClick={(e) => e.stopPropagation()}
                className="p-2 rounded-xl bg-slate-900/80 hover:bg-slate-800 text-white transition"
              >
                <Download className="w-5 h-5" />
              </a>
              <button
                onClick={() => setSelectedImage(null)}
                className="p-2 rounded-xl bg-slate-900/80 hover:bg-slate-800 text-white transition"
              >
                ✕
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

// Custom Code Block component with Syntax Highlighting header & copy
const CodeBlock: React.FC<{ language: string; code: string }> = ({ language, code }) => {
  const [copied, setCopied] = useState(false);

  const handleCopy = () => {
    navigator.clipboard.writeText(code);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="my-3 rounded-xl overflow-hidden border border-[#ECECE8] dark:border-[#2E2E2A] bg-[#1A1A1A] text-[#F7F7F5] shadow-xs">
      <div className="flex items-center justify-between px-3.5 py-1.5 bg-[#232320] border-b border-[#2E2E2A] text-xs text-[#A0A09A]">
        <span className="font-mono font-semibold uppercase text-[11px] text-[#FF6B35]">
          {language || "code"}
        </span>
        <button
          onClick={handleCopy}
          className="flex items-center gap-1 px-2 py-0.5 rounded-md hover:bg-[#2E2E2A] text-[#A0A09A] hover:text-[#F7F7F5] transition text-[11px]"
        >
          {copied ? (
            <>
              <Check className="w-3.5 h-3.5 text-emerald-400" />
              <span className="text-emerald-400">Copied!</span>
            </>
          ) : (
            <>
              <Copy className="w-3.5 h-3.5" />
              <span>Copy Code</span>
            </>
          )}
        </button>
      </div>
      <pre className="p-4 overflow-x-auto text-xs font-mono leading-relaxed selection:bg-[#FF6B35]/30 text-[#F7F7F5]">
        <code>{code}</code>
      </pre>
    </div>
  );
};

// Sub-component to render individual Slide
const SlideViewer: React.FC<{ slide: SlideData }> = ({ slide }) => {
  return (
    <div className="p-5 rounded-xl bg-[#FDFDFC] dark:bg-[#141413] border border-[#ECECE8] dark:border-[#2E2E2A] space-y-3 min-h-[160px]">
      <div>
        <h3 className="text-base font-bold text-[#1A1A1A] dark:text-[#F7F7F5]">{slide.title}</h3>
        {slide.subtitle && <p className="text-xs text-[#FF6B35]">{slide.subtitle}</p>}
      </div>

      {slide.keyMetric && (
        <div className="inline-block px-3 py-1 rounded-lg bg-[#FF6B35]/10 border border-[#FF6B35]/30 text-[#FF6B35] text-xs font-bold">
          ⚡ Key Metric: {slide.keyMetric}
        </div>
      )}

      {slide.bullets && slide.bullets.length > 0 && (
        <ul className="space-y-1.5 text-xs text-[#5A5A55] dark:text-[#A0A09A] list-disc list-inside">
          {slide.bullets.map((b, i) => (
            <li key={i} className="leading-relaxed">
              {b}
            </li>
          ))}
        </ul>
      )}

      {slide.speakerNotes && (
        <div className="pt-2 border-t border-[#ECECE8] dark:border-[#2E2E2A] text-[11px] text-[#A0A09A] italic">
          🗣️ Notes: {slide.speakerNotes}
        </div>
      )}
    </div>
  );
};

// Sub-component to render individual Video Scene
const SceneViewer: React.FC<{ scene: VideoScene }> = ({ scene }) => {
  return (
    <div className="p-4 rounded-xl bg-[#FDFDFC] dark:bg-[#141413] border border-[#ECECE8] dark:border-[#2E2E2A] space-y-2 text-xs">
      <div className="flex items-center justify-between text-[#FF6B35] font-bold">
        <span>Scene #{scene.sceneNumber}</span>
        <span>⏱️ {scene.durationSeconds}s</span>
      </div>

      <div>
        <span className="font-semibold text-[#7A7A75] dark:text-[#A0A09A]">Visual:</span>
        <p className="text-[#1A1A1A] dark:text-[#F7F7F5]">{scene.visualDescription}</p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-[11px] text-[#5A5A55] dark:text-[#A0A09A]">
        <div>
          <span className="text-[#7A7A75] dark:text-[#A0A09A]">Camera:</span> {scene.cameraMovement}
        </div>
        <div>
          <span className="text-[#7A7A75] dark:text-[#A0A09A]">Audio/Voice:</span> {scene.narrationVoiceover}
        </div>
      </div>

      {scene.videoPrompt && (
        <div className="p-2 rounded-lg bg-[#F7F7F5] dark:bg-[#1C1C1A] text-[11px] font-mono text-[#FF6B35] border border-[#ECECE8] dark:border-[#2E2E2A]">
          <span className="text-[#7A7A75] dark:text-[#A0A09A]">AI Prompt:</span> {scene.videoPrompt}
        </div>
      )}
    </div>
  );
};
