import React, { useState, useEffect, useRef } from "react";
import { Sidebar } from "./components/Sidebar";
import { Header } from "./components/Header";
import { WelcomeScreen } from "./components/WelcomeScreen";
import { MessageItem } from "./components/MessageItem";
import { ChatInput } from "./components/ChatInput";
import { ImageStudioModal } from "./components/ImageStudioModal";
import { PresentationModal } from "./components/PresentationModal";
import { VideoStudioModal } from "./components/VideoStudioModal";
import { FileExportModal } from "./components/FileExportModal";
import { SettingsModal } from "./components/SettingsModal";
import {
  Conversation,
  Message,
  UserSettings,
  AppMode,
  Attachment,
  GeneratedImage,
  PresentationPackage,
  VideoProductionPackage,
} from "./types";
import { checkCelebrationIntent, triggerCelebrationConfetti } from "./utils/multilingual";
import { ArrowDown } from "lucide-react";

const DEFAULT_SETTINGS: UserSettings = {
  theme: "dark",
  model: "gemini-3.7-flash",
  temperature: 0.7,
  personaTone: "friendly_fast",
  preferredLanguage: "auto",
  speechVoice: "auto",
  speechRate: 1.0,
  autoSpeak: false,
  soundEffects: true,
  streamResponses: true,
};

export default function App() {
  // Settings State
  const [settings, setSettings] = useState<UserSettings>(() => {
    try {
      const saved = localStorage.getItem("luno_settings");
      return saved ? { ...DEFAULT_SETTINGS, ...JSON.parse(saved) } : DEFAULT_SETTINGS;
    } catch {
      return DEFAULT_SETTINGS;
    }
  });

  // Conversations State
  const [conversations, setConversations] = useState<Conversation[]>(() => {
    try {
      const saved = localStorage.getItem("luno_conversations");
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });

  const [activeChatId, setActiveChatId] = useState<string | null>(() => {
    try {
      const saved = localStorage.getItem("luno_active_chat");
      return saved || null;
    } catch {
      return null;
    }
  });

  // Active Mode & Modals
  const [activeMode, setActiveMode] = useState<AppMode>("chat");
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const [isImageStudioOpen, setIsImageStudioOpen] = useState(false);
  const [isPresentationOpen, setIsPresentationOpen] = useState(false);
  const [isVideoStudioOpen, setIsVideoStudioOpen] = useState(false);
  const [isFileExportOpen, setIsFileExportOpen] = useState(false);
  const [isSettingsOpen, setIsSettingsOpen] = useState(false);

  // Streaming & Abort controller
  const [isStreaming, setIsStreaming] = useState(false);
  const abortControllerRef = useRef<AbortController | null>(null);
  const chatBottomRef = useRef<HTMLDivElement>(null);
  const chatScrollContainerRef = useRef<HTMLDivElement>(null);
  const [showScrollBottom, setShowScrollBottom] = useState(false);

  // Sync dark mode class with html element
  useEffect(() => {
    const root = document.documentElement;
    if (settings.theme === "dark") {
      root.classList.add("dark");
    } else if (settings.theme === "light") {
      root.classList.remove("dark");
    } else {
      // System preference
      if (window.matchMedia("(prefers-color-scheme: dark)").matches) {
        root.classList.add("dark");
      } else {
        root.classList.remove("dark");
      }
    }
    localStorage.setItem("luno_settings", JSON.stringify(settings));
  }, [settings]);

  // Persist conversations
  useEffect(() => {
    localStorage.setItem("luno_conversations", JSON.stringify(conversations));
  }, [conversations]);

  // Persist activeChatId
  useEffect(() => {
    if (activeChatId) {
      localStorage.setItem("luno_active_chat", activeChatId);
    } else {
      localStorage.removeItem("luno_active_chat");
    }
  }, [activeChatId]);

  const activeConversation = conversations.find((c) => c.id === activeChatId);

  // Auto-scroll on new message or stream chunk
  const scrollToBottom = (smooth = true) => {
    chatBottomRef.current?.scrollIntoView({ behavior: smooth ? "smooth" : "auto" });
  };

  useEffect(() => {
    scrollToBottom(false);
  }, [activeChatId]);

  useEffect(() => {
    if (isStreaming) {
      scrollToBottom(false);
    }
  }, [activeConversation?.messages]);

  // Scroll detection for "Scroll to bottom" floating button
  const handleScroll = () => {
    if (chatScrollContainerRef.current) {
      const { scrollTop, scrollHeight, clientHeight } = chatScrollContainerRef.current;
      const isNearBottom = scrollHeight - scrollTop - clientHeight < 120;
      setShowScrollBottom(!isNearBottom);
    }
  };

  // Keyboard shortcuts
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        handleNewChat("chat");
      }
      if (e.key === "Escape") {
        setIsImageStudioOpen(false);
        setIsPresentationOpen(false);
        setIsVideoStudioOpen(false);
        setIsFileExportOpen(false);
        setIsSettingsOpen(false);
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, []);

  // Create New Chat
  const handleNewChat = (mode: AppMode = "chat") => {
    const newChat: Conversation = {
      id: "chat_" + Date.now(),
      title: "New Conversation",
      messages: [],
      createdAt: Date.now(),
      updatedAt: Date.now(),
      mode,
    };
    setConversations((prev) => [newChat, ...prev]);
    setActiveChatId(newChat.id);
    setActiveMode(mode);
  };

  // Delete Chat
  const handleDeleteChat = (id: string) => {
    setConversations((prev) => prev.filter((c) => c.id !== id));
    if (activeChatId === id) {
      const remaining = conversations.filter((c) => c.id !== id);
      setActiveChatId(remaining.length > 0 ? remaining[0].id : null);
    }
  };

  // Toggle Pin Chat
  const handleTogglePin = (id: string) => {
    setConversations((prev) =>
      prev.map((c) => (c.id === id ? { ...c, pinned: !c.pinned } : c))
    );
  };

  // Rename Chat
  const handleRenameChat = (id: string, newTitle: string) => {
    setConversations((prev) =>
      prev.map((c) => (c.id === id ? { ...c, title: newTitle } : c))
    );
  };

  // Clear current active chat
  const handleClearCurrentChat = () => {
    if (activeChatId) {
      setConversations((prev) =>
        prev.map((c) => (c.id === activeChatId ? { ...c, messages: [] } : c))
      );
    }
  };

  // Update Settings
  const handleUpdateSettings = (newSettings: Partial<UserSettings>) => {
    setSettings((prev) => ({ ...prev, ...newSettings }));
  };

  // Stop Streaming
  const handleStopStreaming = () => {
    if (abortControllerRef.current) {
      abortControllerRef.current.abort();
      abortControllerRef.current = null;
    }
    setIsStreaming(false);

    // Mark current streaming message as finished
    if (activeChatId) {
      setConversations((prev) =>
        prev.map((chat) => {
          if (chat.id === activeChatId) {
            const updated = chat.messages.map((m) =>
              m.isStreaming ? { ...m, isStreaming: false } : m
            );
            return { ...chat, messages: updated };
          }
          return chat;
        })
      );
    }
  };

  // Send Message Logic with Real-Time SSE Streaming
  const handleSendMessage = async (text: string, attachments?: Attachment[]) => {
    let chatId = activeChatId;

    // Create chat if none active
    if (!chatId) {
      const newChat: Conversation = {
        id: "chat_" + Date.now(),
        title: text.slice(0, 32) || "New Chat",
        messages: [],
        createdAt: Date.now(),
        updatedAt: Date.now(),
        mode: activeMode,
      };
      setConversations((prev) => [newChat, ...prev]);
      chatId = newChat.id;
      setActiveChatId(chatId);
    }

    const userMessage: Message = {
      id: "msg_user_" + Date.now(),
      role: "user",
      content: text,
      timestamp: Date.now(),
      attachments,
    };

    // Check celebration intent & trigger joyful confetti!
    if (checkCelebrationIntent(text)) {
      triggerCelebrationConfetti();
    }

    // Auto update chat title if it's the first message
    setConversations((prev) =>
      prev.map((chat) => {
        if (chat.id === chatId) {
          const isFirstMessage = chat.messages.length === 0;
          const newTitle = isFirstMessage ? text.slice(0, 32) || "Conversation" : chat.title;
          return {
            ...chat,
            title: newTitle,
            updatedAt: Date.now(),
            messages: [...chat.messages, userMessage],
          };
        }
        return chat;
      })
    );

    // Prepare assistant streaming message
    const assistantMsgId = "msg_asst_" + Date.now();
    const assistantPlaceholder: Message = {
      id: assistantMsgId,
      role: "assistant",
      content: "",
      timestamp: Date.now(),
      isStreaming: true,
      modelUsed: settings.model,
    };

    setConversations((prev) =>
      prev.map((chat) =>
        chat.id === chatId
          ? { ...chat, messages: [...chat.messages, assistantPlaceholder] }
          : chat
      )
    );

    setIsStreaming(true);
    const controller = new AbortController();
    abortControllerRef.current = controller;

    try {
      // Build conversation context
      const currentChat = conversations.find((c) => c.id === chatId);
      const conversationHistory = [...(currentChat?.messages || []), userMessage].map((m) => ({
        role: m.role,
        content: m.content,
        attachments: m.attachments,
      }));

      const res = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          messages: conversationHistory,
          options: {
            model: settings.model,
            temperature: settings.temperature,
            stream: true,
          },
        }),
        signal: controller.signal,
      });

      if (!res.ok) {
        const errJson = await res.json().catch(() => ({}));
        throw new Error(errJson.error?.message || `Server error (${res.status})`);
      }

      if (!res.body) {
        throw new Error("No response body returned from server.");
      }

      const reader = res.body.getReader();
      const decoder = new TextDecoder("utf-8");
      let accumulatedContent = "";

      while (true) {
        const { done, value } = await reader.read();
        if (done) break;

        const rawChunk = decoder.decode(value, { stream: true });
        const lines = rawChunk.split("\n");

        for (const line of lines) {
          if (line.startsWith("data: ")) {
            const dataStr = line.replace("data: ", "").trim();
            if (!dataStr) continue;

            try {
              const parsed = JSON.parse(dataStr);
              if (parsed.text) {
                accumulatedContent += parsed.text;

                setConversations((prev) =>
                  prev.map((chat) => {
                    if (chat.id === chatId) {
                      const updated = chat.messages.map((m) =>
                        m.id === assistantMsgId
                          ? { ...m, content: accumulatedContent, isStreaming: true }
                          : m
                      );
                      return { ...chat, messages: updated };
                    }
                    return chat;
                  })
                );
              } else if (parsed.error) {
                throw new Error(parsed.error.message || "Streaming error");
              } else if (parsed.done) {
                // finished
              }
            } catch (e) {
              // chunk parse ignored
            }
          }
        }
      }

      // Finalize assistant message
      setConversations((prev) =>
        prev.map((chat) => {
          if (chat.id === chatId) {
            const updated = chat.messages.map((m) =>
              m.id === assistantMsgId
                ? { ...m, content: accumulatedContent, isStreaming: false }
                : m
            );
            return { ...chat, messages: updated };
          }
          return chat;
        })
      );
    } catch (err: any) {
      if (err.name === "AbortError") {
        console.log("Stream aborted by user.");
      } else {
        console.error("Chat error:", err);
        setConversations((prev) =>
          prev.map((chat) => {
            if (chat.id === chatId) {
              const updated = chat.messages.map((m) =>
                m.id === assistantMsgId
                  ? {
                      ...m,
                      isStreaming: false,
                      isError: true,
                      errorMessage:
                        err.message ||
                        "Күтпеген қате орын алды. Жүйе баптауларын немесе интернет байланысын тексеріңіз.",
                    }
                  : m
              );
              return { ...chat, messages: updated };
            }
            return chat;
          })
        );
      }
    } finally {
      setIsStreaming(false);
      abortControllerRef.current = null;
    }
  };

  // Regenerate Response
  const handleRegenerate = () => {
    if (!activeConversation || activeConversation.messages.length < 2 || isStreaming) return;
    const messages = [...activeConversation.messages];
    let lastUserIndex = -1;
    for (let i = messages.length - 1; i >= 0; i--) {
      if (messages[i].role === "user") {
        lastUserIndex = i;
        break;
      }
    }

    if (lastUserIndex !== -1) {
      const lastUserMsg = messages[lastUserIndex];
      // remove assistant response
      const updatedMessages = messages.slice(0, lastUserIndex + 1);
      setConversations((prev) =>
        prev.map((c) =>
          c.id === activeChatId ? { ...c, messages: updatedMessages } : c
        )
      );
      handleSendMessage(lastUserMsg.content, lastUserMsg.attachments);
    }
  };

  // Insert Generated Image into Chat
  const handleInsertImage = (img: GeneratedImage) => {
    if (!activeChatId) handleNewChat("image");
    const chatId = activeChatId || conversations[0]?.id;

    const imgMessage: Message = {
      id: "msg_img_" + Date.now(),
      role: "assistant",
      content: `🎨 **Generated Image for:** *"${img.prompt}"*\n\nAspect Ratio: \`${img.aspectRatio}\` • Style: \`${img.style || "Photorealistic"}\``,
      timestamp: Date.now(),
      generatedImages: [img],
    };

    setConversations((prev) =>
      prev.map((c) =>
        c.id === chatId ? { ...c, messages: [...c.messages, imgMessage] } : c
      )
    );
  };

  // Insert Generated Presentation into Chat
  const handleInsertPresentation = (pres: PresentationPackage) => {
    if (!activeChatId) handleNewChat("slides");
    const chatId = activeChatId || conversations[0]?.id;

    const presMessage: Message = {
      id: "msg_pres_" + Date.now(),
      role: "assistant",
      content: `📊 **Presentation Deck Generated:** **${pres.topic}**\n\n- Slides: **${pres.slides.length} slides**\n- Language: **${pres.language}**\n- Theme: **${pres.style}**\n\nYou can view the interactive slides below or click **Download .PPTX** to open in PowerPoint.`,
      timestamp: Date.now(),
      presentation: pres,
    };

    setConversations((prev) =>
      prev.map((c) =>
        c.id === chatId ? { ...c, messages: [...c.messages, presMessage] } : c
      )
    );
  };

  // Insert Generated Video Storyboard into Chat
  const handleInsertVideo = (videoPkg: VideoProductionPackage) => {
    if (!activeChatId) handleNewChat("video");
    const chatId = activeChatId || conversations[0]?.id;

    const vidMessage: Message = {
      id: "msg_vid_" + Date.now(),
      role: "assistant",
      content: `🎬 **Video Storyboard & Production Package:** **${videoPkg.title}**\n\n- Concept: ${videoPkg.concept}\n- Platform: **${videoPkg.targetPlatform}** (${videoPkg.aspectRatio})\n- Scenes: **${videoPkg.scenes.length} scenes** (~${videoPkg.totalDurationSeconds}s)\n- Music Style: *${videoPkg.musicStyle}*`,
      timestamp: Date.now(),
      videoPackage: videoPkg,
    };

    setConversations((prev) =>
      prev.map((c) =>
        c.id === chatId ? { ...c, messages: [...c.messages, vidMessage] } : c
      )
    );
  };

  return (
    <div className="flex h-full w-full bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100 overflow-hidden font-sans">
      {/* Sidebar Navigation */}
      <Sidebar
        conversations={conversations}
        activeChatId={activeChatId}
        onSelectChat={(id) => setActiveChatId(id)}
        onNewChat={handleNewChat}
        onDeleteChat={handleDeleteChat}
        onTogglePin={handleTogglePin}
        onRenameChat={handleRenameChat}
        onOpenSettings={() => setIsSettingsOpen(true)}
        onOpenImageStudio={() => setIsImageStudioOpen(true)}
        onOpenPresentationStudio={() => setIsPresentationOpen(true)}
        onOpenVideoStudio={() => setIsVideoStudioOpen(true)}
        onOpenFileExport={() => setIsFileExportOpen(true)}
        isDarkMode={settings.theme === "dark"}
        onToggleDarkMode={() =>
          handleUpdateSettings({
            theme: settings.theme === "dark" ? "light" : "dark",
          })
        }
        isOpen={isSidebarOpen}
        onClose={() => setIsSidebarOpen(false)}
      />

      {/* Main Chat Workspace */}
      <div className="flex-1 flex flex-col min-w-0 h-full relative">
        {/* Header */}
        <Header
          currentChat={activeConversation}
          onOpenSidebar={() => setIsSidebarOpen(true)}
          onClearChat={handleClearCurrentChat}
          onRenameChat={(title) => {
            if (activeChatId) handleRenameChat(activeChatId, title);
          }}
          onOpenSettings={() => setIsSettingsOpen(true)}
          onOpenImageStudio={() => setIsImageStudioOpen(true)}
          onOpenPresentationStudio={() => setIsPresentationOpen(true)}
          onOpenVideoStudio={() => setIsVideoStudioOpen(true)}
          onOpenFileExport={() => setIsFileExportOpen(true)}
          activeMode={activeMode}
          onSelectMode={(mode) => setActiveMode(mode)}
        />

        {/* Chat Scroll Container */}
        <div
          ref={chatScrollContainerRef}
          onScroll={handleScroll}
          className="flex-1 overflow-y-auto overflow-x-hidden relative"
        >
          {!activeConversation || activeConversation.messages.length === 0 ? (
            <WelcomeScreen
              onSelectPrompt={(promptText) => handleSendMessage(promptText)}
              onOpenImageStudio={() => setIsImageStudioOpen(true)}
              onOpenPresentationStudio={() => setIsPresentationOpen(true)}
              onOpenVideoStudio={() => setIsVideoStudioOpen(true)}
            />
          ) : (
            <div className="divide-y divide-slate-200/40 dark:divide-slate-800/40 pb-6">
              {activeConversation.messages.map((message, index) => (
                <MessageItem
                  key={message.id}
                  message={message}
                  isLast={index === activeConversation.messages.length - 1}
                  onRegenerate={handleRegenerate}
                  onEditPrompt={(content) => handleSendMessage(content)}
                />
              ))}
              <div ref={chatBottomRef} className="h-4" />
            </div>
          )}

          {/* Floating Scroll to Bottom button */}
          {showScrollBottom && (
            <button
              onClick={() => scrollToBottom(true)}
              className="fixed bottom-24 right-6 p-2.5 rounded-full bg-indigo-600 hover:bg-indigo-500 text-white shadow-xl hover:scale-110 active:scale-95 transition-all z-20"
              title="Scroll to bottom"
            >
              <ArrowDown className="w-4 h-4" />
            </button>
          )}
        </div>

        {/* Input Bar */}
        <ChatInput
          onSendMessage={handleSendMessage}
          isStreaming={isStreaming}
          onStopStreaming={handleStopStreaming}
          activeMode={activeMode}
          onSelectMode={setActiveMode}
        />
      </div>

      {/* Studio Modals */}
      <ImageStudioModal
        isOpen={isImageStudioOpen}
        onClose={() => setIsImageStudioOpen(false)}
        onInsertImageToChat={handleInsertImage}
      />

      <PresentationModal
        isOpen={isPresentationOpen}
        onClose={() => setIsPresentationOpen(false)}
        onInsertPresentationToChat={handleInsertPresentation}
      />

      <VideoStudioModal
        isOpen={isVideoStudioOpen}
        onClose={() => setIsVideoStudioOpen(false)}
        onInsertVideoToChat={handleInsertVideo}
      />

      <FileExportModal
        isOpen={isFileExportOpen}
        onClose={() => setIsFileExportOpen(false)}
        currentChat={activeConversation}
      />

      <SettingsModal
        isOpen={isSettingsOpen}
        onClose={() => setIsSettingsOpen(false)}
        settings={settings}
        onUpdateSettings={handleUpdateSettings}
      />
    </div>
  );
}
