import React, { useState } from "react";
import {
  Menu,
  Sparkles,
  Trash2,
  Share2,
  Download,
  Settings as SettingsIcon,
  Image as ImageIcon,
  Presentation,
  Video,
  FileCode2,
  Check,
  Edit3,
} from "lucide-react";
import { AppMode, Conversation } from "../types";

interface HeaderProps {
  currentChat?: Conversation;
  onOpenSidebar: () => void;
  onClearChat: () => void;
  onRenameChat: (newTitle: string) => void;
  onOpenSettings: () => void;
  onOpenImageStudio: () => void;
  onOpenPresentationStudio: () => void;
  onOpenVideoStudio: () => void;
  onOpenFileExport: () => void;
  activeMode: AppMode;
  onSelectMode: (mode: AppMode) => void;
}

export const Header: React.FC<HeaderProps> = ({
  currentChat,
  onOpenSidebar,
  onClearChat,
  onRenameChat,
  onOpenSettings,
  onOpenImageStudio,
  onOpenPresentationStudio,
  onOpenVideoStudio,
  onOpenFileExport,
  activeMode,
  onSelectMode,
}) => {
  const [isEditingTitle, setIsEditingTitle] = useState(false);
  const [titleInput, setTitleInput] = useState(currentChat?.title || "New Chat");
  const [copiedLink, setCopiedLink] = useState(false);

  const handleSaveTitle = (e: React.FormEvent) => {
    e.preventDefault();
    if (titleInput.trim()) {
      onRenameChat(titleInput.trim());
    }
    setIsEditingTitle(false);
  };

  const handleShare = () => {
    navigator.clipboard.writeText(window.location.href);
    setCopiedLink(true);
    setTimeout(() => setCopiedLink(false), 2000);
  };

  return (
    <header className="h-14 px-4 border-b border-[#ECECE8] dark:border-[#2E2E2A] bg-[#FDFDFC]/90 dark:bg-[#141413]/90 backdrop-blur-md flex items-center justify-between z-30 shrink-0 sticky top-0">
      {/* Left section: Hamburger & Title */}
      <div className="flex items-center gap-3 min-w-0">
        <button
          id="header-menu-btn"
          onClick={onOpenSidebar}
          className="p-1.5 rounded-lg text-[#5A5A55] dark:text-[#A0A09A] hover:bg-[#F7F7F5] dark:hover:bg-[#1C1C1A] transition lg:hidden"
          title="Open Menu"
        >
          <Menu className="w-5 h-5" />
        </button>

        <div className="flex items-center gap-2 min-w-0">
          <div className="hidden sm:flex w-6 h-6 rounded-lg bg-gradient-to-tr from-[#FF6B35] to-[#FF8C42] items-center justify-center text-white shrink-0 shadow-xs">
            <Sparkles className="w-3.5 h-3.5" />
          </div>

          {isEditingTitle ? (
            <form onSubmit={handleSaveTitle} className="flex items-center gap-1">
              <input
                type="text"
                value={titleInput}
                onChange={(e) => setTitleInput(e.target.value)}
                autoFocus
                className="px-2 py-0.5 rounded-md bg-white dark:bg-[#232320] border border-[#FF6B35] text-xs font-semibold text-[#1A1A1A] dark:text-[#F7F7F5] focus:outline-none"
              />
              <button type="submit" className="p-1 text-[#FF6B35] hover:text-[#E85924]">
                <Check className="w-4 h-4" />
              </button>
            </form>
          ) : (
            <div className="flex items-center gap-1.5 truncate group">
              <h1 className="text-xs font-bold text-[#1A1A1A] dark:text-[#F7F7F5] tracking-tight truncate">
                {currentChat?.title || "LUNO Assistant"}
              </h1>
              {currentChat && (
                <button
                  onClick={() => {
                    setTitleInput(currentChat.title);
                    setIsEditingTitle(true);
                  }}
                  className="opacity-0 group-hover:opacity-100 p-1 text-[#A0A09A] hover:text-[#FF6B35] transition"
                  title="Rename chat"
                >
                  <Edit3 className="w-3 h-3" />
                </button>
              )}
            </div>
          )}
        </div>
      </div>

      {/* Center section: Quick Studio Mode Pills */}
      <div className="hidden md:flex items-center gap-1 bg-[#F7F7F5] dark:bg-[#1C1C1A] p-1 rounded-xl border border-[#ECECE8] dark:border-[#2E2E2A]">
        <button
          onClick={() => onSelectMode("chat")}
          className={`px-2.5 py-1 rounded-lg text-xs font-medium transition-all ${
            activeMode === "chat"
              ? "bg-white dark:bg-[#232320] text-[#FF6B35] border border-[#ECECE8] dark:border-[#2E2E2A] shadow-xs font-semibold"
              : "text-[#7A7A75] dark:text-[#A0A09A] hover:text-[#1A1A1A] dark:hover:text-[#F7F7F5]"
          }`}
        >
          Chat
        </button>
        <button
          onClick={onOpenImageStudio}
          className="flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-xs font-medium text-[#7A7A75] dark:text-[#A0A09A] hover:text-[#FF6B35] transition"
        >
          <ImageIcon className="w-3.5 h-3.5 text-[#FF6B35]" />
          <span>Image Gen</span>
        </button>
        <button
          onClick={onOpenPresentationStudio}
          className="flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-xs font-medium text-[#7A7A75] dark:text-[#A0A09A] hover:text-emerald-600 dark:hover:text-emerald-400 transition"
        >
          <Presentation className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" />
          <span>Slides (PPTX)</span>
        </button>
        <button
          onClick={onOpenVideoStudio}
          className="flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-xs font-medium text-[#7A7A75] dark:text-[#A0A09A] hover:text-amber-600 dark:hover:text-amber-400 transition"
        >
          <Video className="w-3.5 h-3.5 text-amber-600 dark:text-amber-400" />
          <span>Video Studio</span>
        </button>
      </div>

      {/* Right Action Icons */}
      <div className="flex items-center gap-1">
        <button
          id="btn-export-file"
          onClick={onOpenFileExport}
          title="Export as Document / Slide / PDF"
          className="flex items-center gap-1 px-2.5 py-1 rounded-lg text-[#5A5A55] dark:text-[#A0A09A] hover:bg-[#F7F7F5] dark:hover:bg-[#1C1C1A] hover:text-[#1A1A1A] dark:hover:text-[#F7F7F5] text-xs font-medium transition"
        >
          <Download className="w-3.5 h-3.5 text-sky-600 dark:text-sky-400" />
          <span className="hidden sm:inline">Export</span>
        </button>

        <button
          id="btn-share-link"
          onClick={handleShare}
          title="Share application link"
          className="p-1.5 rounded-lg text-[#5A5A55] dark:text-[#A0A09A] hover:bg-[#F7F7F5] dark:hover:bg-[#1C1C1A] hover:text-[#1A1A1A] dark:hover:text-[#F7F7F5] transition"
        >
          {copiedLink ? <Check className="w-4 h-4 text-emerald-600" /> : <Share2 className="w-4 h-4" />}
        </button>

        {currentChat && currentChat.messages.length > 0 && (
          <button
            id="btn-clear-chat"
            onClick={onClearChat}
            title="Clear current messages"
            className="p-1.5 rounded-lg text-[#A0A09A] hover:text-rose-500 hover:bg-rose-50 dark:hover:bg-rose-950/20 transition"
          >
            <Trash2 className="w-4 h-4" />
          </button>
        )}

        <button
          id="btn-open-settings"
          onClick={onOpenSettings}
          title="Settings & Persona"
          className="p-1.5 rounded-lg text-[#5A5A55] dark:text-[#A0A09A] hover:bg-[#F7F7F5] dark:hover:bg-[#1C1C1A] hover:text-[#1A1A1A] dark:hover:text-[#F7F7F5] transition"
        >
          <SettingsIcon className="w-4 h-4" />
        </button>
      </div>
    </header>
  );
};
