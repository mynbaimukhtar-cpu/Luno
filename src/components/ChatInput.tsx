import React, { useState, useRef, useEffect } from "react";
import {
  Send,
  Square,
  Mic,
  MicOff,
  Paperclip,
  X,
  Sparkles,
  Image as ImageIcon,
  Presentation,
  Video,
  FileCode2,
} from "lucide-react";
import { Attachment, AppMode } from "../types";
import { isSpeechRecognitionSupported, createSpeechRecognizer } from "../utils/speechUtils";

interface ChatInputProps {
  onSendMessage: (text: string, attachments?: Attachment[]) => void;
  isStreaming: boolean;
  onStopStreaming: () => void;
  activeMode: AppMode;
  onSelectMode: (mode: AppMode) => void;
  placeholder?: string;
}

export const ChatInput: React.FC<ChatInputProps> = ({
  onSendMessage,
  isStreaming,
  onStopStreaming,
  activeMode,
  onSelectMode,
  placeholder,
}) => {
  const [inputText, setInputText] = useState("");
  const [attachments, setAttachments] = useState<Attachment[]>([]);
  const [isRecording, setIsRecording] = useState(false);
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const recognizerRef = useRef<any>(null);

  // Auto-resize textarea
  useEffect(() => {
    if (textareaRef.current) {
      textareaRef.current.style.height = "auto";
      textareaRef.current.style.height = `${Math.min(textareaRef.current.scrollHeight, 180)}px`;
    }
  }, [inputText]);

  const handleSend = () => {
    if ((inputText.trim() || attachments.length > 0) && !isStreaming) {
      onSendMessage(inputText.trim(), attachments);
      setInputText("");
      setAttachments([]);
      if (textareaRef.current) {
        textareaRef.current.style.height = "auto";
      }
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  // Handle File Uploads (Images or text files)
  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files || files.length === 0) return;

    Array.from(files).forEach((file) => {
      const reader = new FileReader();
      const isImg = file.type.startsWith("image/");

      if (isImg) {
        reader.onload = (event) => {
          setAttachments((prev) => [
            ...prev,
            {
              id: "att_" + Date.now() + "_" + Math.random(),
              name: file.name,
              type: file.type,
              size: file.size,
              dataUrl: event.target?.result as string,
            },
          ]);
        };
        reader.readAsDataURL(file);
      } else {
        reader.onload = (event) => {
          setAttachments((prev) => [
            ...prev,
            {
              id: "att_" + Date.now() + "_" + Math.random(),
              name: file.name,
              type: file.type,
              size: file.size,
              textSnippet: event.target?.result as string,
            },
          ]);
        };
        reader.readAsText(file);
      }
    });

    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
  };

  const removeAttachment = (id: string) => {
    setAttachments((prev) => prev.filter((a) => a.id !== id));
  };

  // Toggle Speech Recognition
  const toggleSpeech = () => {
    if (isRecording) {
      if (recognizerRef.current) {
        recognizerRef.current.stop();
      }
      setIsRecording(false);
    } else {
      try {
        const recognizer = createSpeechRecognizer(
          (transcript) => {
            setInputText((prev) => (prev ? `${prev} ${transcript}` : transcript));
          },
          (error) => {
            console.warn("Speech error:", error);
            setIsRecording(false);
          },
          () => {
            setIsRecording(false);
          },
          "kk-KZ" // Default to Kazakh with multilingual tolerance
        );
        recognizerRef.current = recognizer;
        recognizer.start();
        setIsRecording(true);
      } catch (err) {
        alert("Speech recognition is not supported in this browser.");
      }
    }
  };

  const defaultPlaceholder =
    activeMode === "image"
      ? "Describe an image to create (e.g. 'A futuristic cyberpunk skyline in golden hour')..."
      : activeMode === "slides"
      ? "Enter a presentation topic (e.g. 'AI Trends in 2026')..."
      : activeMode === "video"
      ? "Enter a video concept (e.g. 'How to make authentic Kazakh beshbarmak in 60s')..."
      : "Ask LUNO anything in Kazakh, English, Russian, Turkish, etc... (Shift + Enter for new line)";

  return (
    <div className="max-w-4xl mx-auto px-4 pb-4 sm:pb-6 w-full">
      <div className="relative bg-white dark:bg-[#1C1C1A] rounded-2xl border border-[#ECECE8] dark:border-[#2E2E2A] shadow-xs focus-within:border-[#FF6B35] dark:focus-within:border-[#FF6B35] transition-all p-3">
        {/* Attachment Previews */}
        {attachments.length > 0 && (
          <div className="flex flex-wrap gap-2 pb-2 mb-2 border-b border-[#ECECE8] dark:border-[#2E2E2A]">
            {attachments.map((att) => (
              <div
                key={att.id}
                className="relative group flex items-center gap-2 p-1.5 pr-2 rounded-lg bg-[#F7F7F5] dark:bg-[#232320] text-xs border border-[#ECECE8] dark:border-[#2E2E2A]"
              >
                {att.dataUrl ? (
                  <img
                    src={att.dataUrl}
                    alt={att.name}
                    className="w-7 h-7 rounded object-cover"
                  />
                ) : (
                  <span className="font-mono text-[#FF6B35]">FILE</span>
                )}
                <span className="truncate max-w-[120px] font-medium text-[#1A1A1A] dark:text-[#F7F7F5]">
                  {att.name}
                </span>
                <button
                  type="button"
                  onClick={() => removeAttachment(att.id)}
                  className="p-0.5 rounded-full text-[#A0A09A] hover:text-rose-500"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              </div>
            ))}
          </div>
        )}

        {/* Text Area */}
        <textarea
          ref={textareaRef}
          id="chat-textarea"
          value={inputText}
          onChange={(e) => setInputText(e.target.value)}
          onKeyDown={handleKeyDown}
          placeholder={placeholder || defaultPlaceholder}
          rows={1}
          className="w-full bg-transparent text-sm text-[#1A1A1A] dark:text-[#F7F7F5] placeholder-[#A0A09A] focus:outline-none resize-none max-h-[180px] leading-relaxed"
        />

        {/* Toolbar Controls */}
        <div className="flex items-center justify-between pt-2 mt-1 border-t border-[#ECECE8] dark:border-[#2E2E2A]">
          <div className="flex items-center gap-1">
            {/* Attachment Button */}
            <input
              type="file"
              ref={fileInputRef}
              onChange={handleFileChange}
              multiple
              accept="image/*,.txt,.md,.json,.js,.ts,.tsx,.py,.html,.css"
              className="hidden"
            />
            <button
              type="button"
              id="btn-attachment"
              onClick={() => fileInputRef.current?.click()}
              title="Attach Image or Code file"
              className="p-2 rounded-xl text-[#7A7A75] hover:text-[#FF6B35] hover:bg-[#F7F7F5] dark:hover:bg-[#232320] transition"
            >
              <Paperclip className="w-4 h-4" />
            </button>

            {/* Mic voice input */}
            {isSpeechRecognitionSupported() && (
              <button
                type="button"
                id="btn-voice-input"
                onClick={toggleSpeech}
                title={isRecording ? "Stop Recording" : "Voice Input (Kazakh, Russian, English)"}
                className={`p-2 rounded-xl transition ${
                  isRecording
                    ? "bg-rose-500 text-white animate-pulse"
                    : "text-[#7A7A75] hover:text-[#FF6B35] hover:bg-[#F7F7F5] dark:hover:bg-[#232320]"
                }`}
              >
                {isRecording ? <MicOff className="w-4 h-4" /> : <Mic className="w-4 h-4" />}
              </button>
            )}
          </div>

          <div className="flex items-center gap-2">
            {/* Stream state / Stop or Send button */}
            {isStreaming ? (
              <button
                type="button"
                id="btn-stop-generating"
                onClick={onStopStreaming}
                className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-[#1A1A1A] dark:bg-[#F7F7F5] text-white dark:text-[#1A1A1A] text-xs font-semibold shadow-xs transition"
              >
                <Square className="w-3.5 h-3.5 fill-rose-500 text-rose-500" />
                <span>Stop</span>
              </button>
            ) : (
              <button
                type="button"
                id="btn-send-message"
                disabled={!inputText.trim() && attachments.length === 0}
                onClick={handleSend}
                className="flex items-center justify-center w-8 h-8 rounded-xl bg-[#FF6B35] hover:bg-[#E85924] disabled:opacity-30 disabled:hover:scale-100 text-white shadow-xs transition-all hover:scale-105 active:scale-95"
              >
                <Send className="w-4 h-4" />
              </button>
            )}
          </div>
        </div>
      </div>

      <div className="flex items-center justify-between px-2 pt-1.5 text-[11px] text-[#A0A09A]">
        <span>LUNO understands typos, slang, Kazakh, Russian & English</span>
        <span className="hidden sm:inline">Press Enter to send • Shift + Enter for new line</span>
      </div>
    </div>
  );
};
