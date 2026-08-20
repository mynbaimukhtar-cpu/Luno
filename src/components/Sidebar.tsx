import React, { useState } from "react";
import {
  MessageSquare,
  Plus,
  Search,
  Pin,
  Trash2,
  Settings,
  Sparkles,
  Image as ImageIcon,
  Presentation,
  Video,
  FileDown,
  Moon,
  Sun,
  Edit2,
  Check,
  X,
  Code2,
  Wand2,
} from "lucide-react";
import { Conversation, AppMode } from "../types";

interface SidebarProps {
  conversations: Conversation[];
  activeChatId: string | null;
  onSelectChat: (id: string) => void;
  onNewChat: (mode?: AppMode) => void;
  onDeleteChat: (id: string) => void;
  onTogglePin: (id: string) => void;
  onRenameChat: (id: string, newTitle: string) => void;
  onOpenSettings: () => void;
  onOpenImageStudio: () => void;
  onOpenPresentationStudio: () => void;
  onOpenVideoStudio: () => void;
  onOpenFileExport: () => void;
  isDarkMode: boolean;
  onToggleDarkMode: () => void;
  isOpen: boolean;
  onClose: () => void;
}

export const Sidebar: React.FC<SidebarProps> = ({
  conversations,
  activeChatId,
  onSelectChat,
  onNewChat,
  onDeleteChat,
  onTogglePin,
  onRenameChat,
  onOpenSettings,
  onOpenImageStudio,
  onOpenPresentationStudio,
  onOpenVideoStudio,
  onOpenFileExport,
  isDarkMode,
  onToggleDarkMode,
  isOpen,
  onClose,
}) => {
  const [searchQuery, setSearchQuery] = useState("");
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editTitle, setEditTitle] = useState("");

  const filteredConversations = conversations.filter((c) =>
    c.title.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const pinnedChats = filteredConversations.filter((c) => c.pinned);
  const recentChats = filteredConversations.filter((c) => !c.pinned);

  const startEditing = (chat: Conversation, e: React.MouseEvent) => {
    e.stopPropagation();
    setEditingId(chat.id);
    setEditTitle(chat.title);
  };

  const saveEditing = (id: string, e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if (editTitle.trim()) {
      onRenameChat(id, editTitle.trim());
    }
    setEditingId(null);
  };

  return (
    <>
      {/* Mobile backdrop */}
      {isOpen && (
        <div
          id="sidebar-backdrop"
          className="fixed inset-0 bg-slate-900/60 backdrop-blur-xs z-40 lg:hidden"
          onClick={onClose}
        />
      )}

      <aside
        id="sidebar"
        className={`fixed lg:static top-0 left-0 bottom-0 z-50 w-72 bg-[#F7F7F5] dark:bg-[#1C1C1A] text-[#1A1A1A] dark:text-[#F7F7F5] flex flex-col border-r border-[#ECECE8] dark:border-[#2E2E2A] transition-transform duration-300 ease-in-out ${
          isOpen ? "translate-x-0" : "-translate-x-full lg:translate-x-0"
        }`}
      >
        {/* Brand Header */}
        <div className="p-4 border-b border-[#ECECE8] dark:border-[#2E2E2A] flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-xl bg-gradient-to-tr from-[#FF6B35] to-[#FF8C42] flex items-center justify-center shadow-xs">
              <Sparkles className="w-4 h-4 text-white" />
            </div>
            <div>
              <div className="flex items-center gap-1.5">
                <span className="font-bold text-base tracking-tight text-[#1A1A1A] dark:text-[#F7F7F5]">LUNO</span>
                <span className="text-[10px] uppercase font-bold tracking-wider px-1.5 py-0.5 rounded-md bg-[#FF6B35]/10 text-[#FF6B35] border border-[#FF6B35]/20">
                  AI v3.7
                </span>
              </div>
              <p className="text-[11px] text-[#7A7A75] dark:text-[#A0A09A]">Multilingual Assistant</p>
            </div>
          </div>
          <button
            id="sidebar-close-btn"
            onClick={onClose}
            className="p-1.5 rounded-lg text-[#7A7A75] hover:text-[#1A1A1A] dark:hover:text-[#F7F7F5] hover:bg-[#ECECE8] dark:hover:bg-[#2E2E2A] lg:hidden"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Action Buttons */}
        <div className="p-3 space-y-2">
          <button
            id="btn-new-chat"
            onClick={() => {
              onNewChat("chat");
              onClose();
            }}
            className="w-full flex items-center justify-center gap-2 py-2.5 px-4 rounded-xl bg-[#FF6B35] hover:bg-[#E85924] text-white font-medium text-xs shadow-xs transition-all hover:scale-[1.01] active:scale-[0.99]"
          >
            <Plus className="w-4 h-4" />
            <span>New Chat</span>
          </button>

          {/* Quick Studio Tools Grid */}
          <div className="grid grid-cols-4 gap-1 pt-1">
            <button
              id="tool-btn-image"
              title="Image Studio"
              onClick={onOpenImageStudio}
              className="flex flex-col items-center justify-center p-2 rounded-lg bg-white dark:bg-[#232320] border border-[#ECECE8] dark:border-[#2E2E2A] hover:border-[#FF6B35]/50 text-[#5A5A55] dark:text-[#A0A09A] hover:text-[#FF6B35] transition text-[10px] font-medium gap-1"
            >
              <ImageIcon className="w-3.5 h-3.5 text-[#FF6B35]" />
              <span>Image</span>
            </button>
            <button
              id="tool-btn-slides"
              title="Presentation Maker"
              onClick={onOpenPresentationStudio}
              className="flex flex-col items-center justify-center p-2 rounded-lg bg-white dark:bg-[#232320] border border-[#ECECE8] dark:border-[#2E2E2A] hover:border-[#FF6B35]/50 text-[#5A5A55] dark:text-[#A0A09A] hover:text-[#FF6B35] transition text-[10px] font-medium gap-1"
            >
              <Presentation className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" />
              <span>Slides</span>
            </button>
            <button
              id="tool-btn-video"
              title="Video Studio"
              onClick={onOpenVideoStudio}
              className="flex flex-col items-center justify-center p-2 rounded-lg bg-white dark:bg-[#232320] border border-[#ECECE8] dark:border-[#2E2E2A] hover:border-[#FF6B35]/50 text-[#5A5A55] dark:text-[#A0A09A] hover:text-[#FF6B35] transition text-[10px] font-medium gap-1"
            >
              <Video className="w-3.5 h-3.5 text-amber-600 dark:text-amber-400" />
              <span>Video</span>
            </button>
            <button
              id="tool-btn-files"
              title="File Generator & Exporter"
              onClick={onOpenFileExport}
              className="flex flex-col items-center justify-center p-2 rounded-lg bg-white dark:bg-[#232320] border border-[#ECECE8] dark:border-[#2E2E2A] hover:border-[#FF6B35]/50 text-[#5A5A55] dark:text-[#A0A09A] hover:text-[#FF6B35] transition text-[10px] font-medium gap-1"
            >
              <FileDown className="w-3.5 h-3.5 text-sky-600 dark:text-sky-400" />
              <span>Files</span>
            </button>
          </div>
        </div>

        {/* Search Chats */}
        <div className="px-3 pb-2">
          <div className="relative">
            <Search className="w-3.5 h-3.5 absolute left-3 top-1/2 -translate-y-1/2 text-[#A0A09A]" />
            <input
              id="chat-search-input"
              type="text"
              placeholder="Search conversations..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-8 pr-3 py-1.5 rounded-lg bg-white dark:bg-[#232320] border border-[#ECECE8] dark:border-[#2E2E2A] text-xs text-[#1A1A1A] dark:text-[#F7F7F5] placeholder-[#A0A09A] focus:outline-none focus:border-[#FF6B35]"
            />
            {searchQuery && (
              <button
                onClick={() => setSearchQuery("")}
                className="absolute right-2.5 top-1/2 -translate-y-1/2 text-[#A0A09A] hover:text-[#1A1A1A] dark:hover:text-[#F7F7F5]"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            )}
          </div>
        </div>

        {/* Conversation List */}
        <div className="flex-1 overflow-y-auto px-2 space-y-3 py-1">
          {/* Pinned section */}
          {pinnedChats.length > 0 && (
            <div>
              <div className="px-2 py-1 text-[11px] font-semibold text-[#7A7A75] dark:text-[#A0A09A] flex items-center gap-1 uppercase tracking-wider">
                <Pin className="w-3 h-3 text-[#FF6B35]" />
                <span>Pinned</span>
              </div>
              <div className="space-y-0.5">
                {pinnedChats.map((chat) => (
                  <ChatListItem
                    key={chat.id}
                    chat={chat}
                    isActive={chat.id === activeChatId}
                    isEditing={editingId === chat.id}
                    editTitle={editTitle}
                    onSetEditTitle={setEditTitle}
                    onSaveEdit={(e) => saveEditing(chat.id, e)}
                    onCancelEdit={() => setEditingId(null)}
                    onStartEdit={(e) => startEditing(chat, e)}
                    onSelect={() => {
                      onSelectChat(chat.id);
                      onClose();
                    }}
                    onDelete={(e) => {
                      e.stopPropagation();
                      onDeleteChat(chat.id);
                    }}
                    onTogglePin={(e) => {
                      e.stopPropagation();
                      onTogglePin(chat.id);
                    }}
                  />
                ))}
              </div>
            </div>
          )}

          {/* Recent Chats */}
          <div>
            <div className="px-2 py-1 text-[11px] font-semibold text-[#7A7A75] dark:text-[#A0A09A] flex items-center gap-1 uppercase tracking-wider">
              <MessageSquare className="w-3 h-3" />
              <span>Recent</span>
            </div>
            {recentChats.length === 0 && pinnedChats.length === 0 ? (
              <div className="p-4 text-center text-xs text-[#A0A09A]">
                No conversations yet.<br />Start a new chat with LUNO!
              </div>
            ) : (
              <div className="space-y-0.5">
                {recentChats.map((chat) => (
                  <ChatListItem
                    key={chat.id}
                    chat={chat}
                    isActive={chat.id === activeChatId}
                    isEditing={editingId === chat.id}
                    editTitle={editTitle}
                    onSetEditTitle={setEditTitle}
                    onSaveEdit={(e) => saveEditing(chat.id, e)}
                    onCancelEdit={() => setEditingId(null)}
                    onStartEdit={(e) => startEditing(chat, e)}
                    onSelect={() => {
                      onSelectChat(chat.id);
                      onClose();
                    }}
                    onDelete={(e) => {
                      e.stopPropagation();
                      onDeleteChat(chat.id);
                    }}
                    onTogglePin={(e) => {
                      e.stopPropagation();
                      onTogglePin(chat.id);
                    }}
                  />
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Footer */}
        <div className="p-3 border-t border-[#ECECE8] dark:border-[#2E2E2A] bg-[#F7F7F5] dark:bg-[#1C1C1A] flex items-center justify-between">
          <button
            id="btn-settings"
            onClick={onOpenSettings}
            className="flex items-center gap-2 py-1.5 px-3 rounded-lg text-[#5A5A55] dark:text-[#A0A09A] hover:text-[#1A1A1A] dark:hover:text-[#F7F7F5] hover:bg-[#ECECE8] dark:hover:bg-[#2E2E2A] text-xs font-medium transition"
          >
            <Settings className="w-4 h-4 text-[#7A7A75]" />
            <span>Settings</span>
          </button>

          <button
            id="btn-toggle-theme"
            onClick={onToggleDarkMode}
            title={isDarkMode ? "Switch to Light Mode" : "Switch to Dark Mode"}
            className="p-2 rounded-lg text-[#7A7A75] hover:text-[#1A1A1A] dark:hover:text-[#F7F7F5] hover:bg-[#ECECE8] dark:hover:bg-[#2E2E2A] transition"
          >
            {isDarkMode ? <Sun className="w-4 h-4 text-amber-500" /> : <Moon className="w-4 h-4 text-[#5A5A55]" />}
          </button>
        </div>
      </aside>
    </>
  );
};

interface ChatListItemProps {
  chat: Conversation;
  isActive: boolean;
  isEditing: boolean;
  editTitle: string;
  onSetEditTitle: (val: string) => void;
  onSaveEdit: (e?: React.FormEvent) => void;
  onCancelEdit: () => void;
  onStartEdit: (e: React.MouseEvent) => void;
  onSelect: () => void;
  onDelete: (e: React.MouseEvent) => void;
  onTogglePin: (e: React.MouseEvent) => void;
}

const ChatListItem: React.FC<ChatListItemProps> = ({
  chat,
  isActive,
  isEditing,
  editTitle,
  onSetEditTitle,
  onSaveEdit,
  onCancelEdit,
  onStartEdit,
  onSelect,
  onDelete,
  onTogglePin,
}) => {
  if (isEditing) {
    return (
      <form onSubmit={onSaveEdit} className="p-1">
        <div className="flex items-center gap-1 bg-white dark:bg-[#232320] rounded-lg p-1 border border-[#FF6B35]">
          <input
            type="text"
            value={editTitle}
            onChange={(e) => onSetEditTitle(e.target.value)}
            autoFocus
            className="w-full bg-transparent text-xs text-[#1A1A1A] dark:text-[#F7F7F5] px-2 py-1 focus:outline-none"
          />
          <button type="submit" className="p-1 text-[#FF6B35] hover:text-[#E85924]">
            <Check className="w-3.5 h-3.5" />
          </button>
          <button type="button" onClick={onCancelEdit} className="p-1 text-[#A0A09A] hover:text-[#1A1A1A] dark:hover:text-[#F7F7F5]">
            <X className="w-3.5 h-3.5" />
          </button>
        </div>
      </form>
    );
  }

  return (
    <div
      onClick={onSelect}
      className={`group relative flex items-center justify-between px-3 py-2 rounded-xl text-xs cursor-pointer transition-all ${
        isActive
          ? "bg-white dark:bg-[#232320] text-[#1A1A1A] dark:text-[#F7F7F5] font-semibold border border-[#ECECE8] dark:border-[#2E2E2A] shadow-xs"
          : "text-[#5A5A55] dark:text-[#A0A09A] hover:bg-white/60 dark:hover:bg-[#232320]/60 hover:text-[#1A1A1A] dark:hover:text-[#F7F7F5]"
      }`}
    >
      <div className="flex items-center gap-2.5 truncate">
        <MessageSquare className={`w-3.5 h-3.5 shrink-0 ${isActive ? "text-[#FF6B35]" : "text-[#A0A09A]"}`} />
        <span className="truncate">{chat.title}</span>
      </div>

      <div className="hidden group-hover:flex items-center gap-1 shrink-0">
        <button
          type="button"
          onClick={onTogglePin}
          title={chat.pinned ? "Unpin" : "Pin"}
          className="p-1 text-[#A0A09A] hover:text-[#FF6B35] transition"
        >
          <Pin className={`w-3 h-3 ${chat.pinned ? "fill-[#FF6B35] text-[#FF6B35]" : ""}`} />
        </button>
        <button
          type="button"
          onClick={onStartEdit}
          title="Rename"
          className="p-1 text-[#A0A09A] hover:text-[#FF6B35] transition"
        >
          <Edit2 className="w-3 h-3" />
        </button>
        <button
          type="button"
          onClick={onDelete}
          title="Delete"
          className="p-1 text-[#A0A09A] hover:text-rose-500 transition"
        >
          <Trash2 className="w-3 h-3" />
        </button>
      </div>
    </div>
  );
};
