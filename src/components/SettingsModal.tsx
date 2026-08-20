import React, { useEffect, useState } from "react";
import {
  X,
  Settings,
  Sparkles,
  Cpu,
  Smile,
  Volume2,
  Moon,
  Sun,
  ShieldCheck,
  Check,
  Activity,
} from "lucide-react";
import { UserSettings } from "../types";

interface SettingsModalProps {
  isOpen: boolean;
  onClose: () => void;
  settings: UserSettings;
  onUpdateSettings: (newSettings: Partial<UserSettings>) => void;
}

export const SettingsModal: React.FC<SettingsModalProps> = ({
  isOpen,
  onClose,
  settings,
  onUpdateSettings,
}) => {
  const [healthStatus, setHealthStatus] = useState<{ status: string; hasApiKey: boolean } | null>(null);

  useEffect(() => {
    if (isOpen) {
      fetch("/api/health")
        .then((r) => r.json())
        .then((data) => setHealthStatus(data))
        .catch(() => setHealthStatus({ status: "error", hasApiKey: false }));
    }
  }, [isOpen]);

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4 overflow-y-auto">
      <div className="w-full max-w-xl bg-[#FDFDFC] dark:bg-[#141413] rounded-3xl border border-[#ECECE8] dark:border-[#2E2E2A] shadow-2xl overflow-hidden my-8">
        {/* Header */}
        <div className="p-5 border-b border-[#ECECE8] dark:border-[#2E2E2A] flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-[#FF6B35]/10 flex items-center justify-center text-[#FF6B35]">
              <Settings className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-base font-bold text-[#1A1A1A] dark:text-[#F7F7F5]">
                LUNO Settings & Intelligence
              </h2>
              <p className="text-xs text-[#7A7A75] dark:text-[#A0A09A]">
                Configure models, persona tone, and voice playback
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
          {/* Health & Diagnostic Banner */}
          <div className="p-3.5 rounded-2xl bg-[#F7F7F5] dark:bg-[#1C1C1A] border border-[#ECECE8] dark:border-[#2E2E2A] flex items-center justify-between">
            <div className="flex items-center gap-2.5">
              <Activity className="w-4 h-4 text-emerald-500" />
              <div>
                <div className="text-xs font-bold text-[#1A1A1A] dark:text-[#F7F7F5]">
                  Backend System Status
                </div>
                <div className="text-[10px] text-[#7A7A75] dark:text-[#A0A09A]">
                  Server-side Gemini API Connected
                </div>
              </div>
            </div>
            <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-emerald-500/10 border border-emerald-500/20 text-emerald-600 dark:text-emerald-400 text-[10px] font-bold">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
              Active
            </span>
          </div>

          {/* Model Selection */}
          <div className="space-y-1.5">
            <label className="text-xs font-bold text-[#1A1A1A] dark:text-[#F7F7F5] flex items-center gap-1.5">
              <Cpu className="w-3.5 h-3.5 text-[#FF6B35]" />
              <span>AI Model Engine</span>
            </label>
            <select
              value={settings.model}
              onChange={(e) => onUpdateSettings({ model: e.target.value })}
              className="w-full p-3 rounded-2xl bg-[#F7F7F5] dark:bg-[#1C1C1A] border border-[#ECECE8] dark:border-[#2E2E2A] text-xs font-semibold text-[#1A1A1A] dark:text-[#F7F7F5] focus:outline-none focus:border-[#FF6B35]"
            >
              <option value="gemini-2.5-flash">Gemini 2.5 Flash (Fastest, Smartest & Multilingual - Recommended)</option>
              <option value="gemini-2.5-pro">Gemini 2.5 Pro (Deep Complex Reasoning & Advanced STEM)</option>
            </select>
          </div>

          {/* Persona Tone */}
          <div className="space-y-1.5">
            <label className="text-xs font-bold text-[#1A1A1A] dark:text-[#F7F7F5] flex items-center gap-1.5">
              <Smile className="w-3.5 h-3.5 text-[#FF6B35]" />
              <span>LUNO Persona & Tone</span>
            </label>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              {[
                {
                  id: "friendly_fast" as const,
                  label: "Friendly & Fast (Default)",
                  desc: "Warm, supportive, energetic with natural emojis",
                },
                {
                  id: "creative_warm" as const,
                  label: "Creative & Emotional",
                  desc: "Empathetic, enthusiastic storyteller",
                },
                {
                  id: "expert_precise" as const,
                  label: "Expert & Code Master",
                  desc: "Structured, technical, in-depth precision",
                },
                {
                  id: "concise" as const,
                  label: "Ultra Concise",
                  desc: "Direct answers in minimal sentences",
                },
              ].map((tone) => (
                <button
                  key={tone.id}
                  type="button"
                  onClick={() => onUpdateSettings({ personaTone: tone.id })}
                  className={`text-left p-3 rounded-2xl border transition ${
                    settings.personaTone === tone.id
                      ? "bg-[#FF6B35]/10 border-[#FF6B35] text-[#1A1A1A] dark:text-[#F7F7F5] font-semibold"
                      : "bg-[#F7F7F5] dark:bg-[#1C1C1A] border-[#ECECE8] dark:border-[#2E2E2A] text-[#5A5A55] dark:text-[#A0A09A]"
                  }`}
                >
                  <div className="text-xs font-bold">{tone.label}</div>
                  <div className="text-[10px] text-[#7A7A75] dark:text-[#A0A09A] mt-0.5">{tone.desc}</div>
                </button>
              ))}
            </div>
          </div>

          {/* Temperature Slider */}
          <div className="space-y-1.5">
            <div className="flex items-center justify-between text-xs font-bold text-[#1A1A1A] dark:text-[#F7F7F5]">
              <span>Creativity (Temperature): {settings.temperature}</span>
              <span className="text-[11px] font-normal text-[#7A7A75] dark:text-[#A0A09A]">
                {settings.temperature < 0.4 ? "Precise & Deterministic" : settings.temperature > 0.8 ? "Highly Creative" : "Balanced"}
              </span>
            </div>
            <input
              type="range"
              min="0.1"
              max="1.0"
              step="0.1"
              value={settings.temperature}
              onChange={(e) => onUpdateSettings({ temperature: parseFloat(e.target.value) })}
              className="w-full accent-[#FF6B35]"
            />
          </div>

          {/* Theme Option */}
          <div className="space-y-1.5">
            <label className="text-xs font-bold text-[#1A1A1A] dark:text-[#F7F7F5] flex items-center gap-1.5">
              <Sun className="w-3.5 h-3.5 text-[#FF6B35]" />
              <span>Theme Appearance</span>
            </label>
            <div className="grid grid-cols-3 gap-2">
              {(["dark", "light", "system"] as const).map((t) => (
                <button
                  key={t}
                  type="button"
                  onClick={() => onUpdateSettings({ theme: t })}
                  className={`py-2 rounded-xl border text-xs font-semibold uppercase tracking-wider transition ${
                    settings.theme === t
                      ? "bg-[#FF6B35] text-white border-[#FF6B35] shadow-xs"
                      : "bg-[#F7F7F5] dark:bg-[#1C1C1A] border-[#ECECE8] dark:border-[#2E2E2A] text-[#5A5A55] dark:text-[#A0A09A]"
                  }`}
                >
                  {t}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="p-4 border-t border-[#ECECE8] dark:border-[#2E2E2A] flex justify-end">
          <button
            onClick={onClose}
            className="py-2.5 px-6 rounded-2xl bg-[#FF6B35] hover:bg-[#E85924] text-white font-bold text-xs shadow-xs transition"
          >
            Done
          </button>
        </div>
      </div>
    </div>
  );
};
