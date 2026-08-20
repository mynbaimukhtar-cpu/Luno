import confetti from "canvas-confetti";

/**
 * Checks if user message is celebrating a win / success / gratitude
 */
export function checkCelebrationIntent(text: string): boolean {
  const lower = text.toLowerCase();
  const celebrationKeywords = [
    "finally",
    "i made it",
    "it works",
    "it worked",
    "ура",
    "жасадым",
    "істеді",
    "шықты",
    "рахмет",
    "керемет",
    "thank you",
    "thanks a lot",
    "спасибо",
    "получилось",
    "сработало",
    "🎉",
    "🥳",
    "🚀",
    "🔥",
    "😭❤️",
    "omg it worked",
    "рахметт",
    "raxmet",
    "rahmet",
  ];

  return celebrationKeywords.some((kw) => lower.includes(kw));
}

/**
 * Fires vibrant celebratory confetti particles
 */
export function triggerCelebrationConfetti() {
  confetti({
    particleCount: 80,
    spread: 70,
    origin: { y: 0.6 },
    colors: ["#6366F1", "#EC4899", "#10B981", "#F59E0B", "#8B5CF6"],
  });
}

/**
 * Detects predominant language from text
 */
export function detectLanguage(text: string): { code: string; label: string; flag: string } {
  const lower = text.toLowerCase();

  // Kazakh specific letters: ә, і, ң, ғ, ү, ұ, қ, ө, һ
  if (/[әіңғүұқөһ]/i.test(lower) || /\b(сәлем|қалайсың|рахмет|жақсы|болды|қандай|неге|қайда|мен|сен|біз)\b/i.test(lower)) {
    return { code: "kk", label: "Қазақша", flag: "🇰🇿" };
  }

  // Russian
  if (/[\u0400-\u04FF]/.test(text)) {
    return { code: "ru", label: "Русский", flag: "🇷🇺" };
  }

  // Turkish: ğ, ı, ş, ç
  if (/[ğışç]/i.test(lower) || /\b(merhaba|nasılsın|teşekkürler|güzel)\b/i.test(lower)) {
    return { code: "tr", label: "Türkçe", flag: "🇹🇷" };
  }

  // Chinese
  if (/[\u4e00-\u9fa5]/.test(text)) {
    return { code: "zh", label: "中文", flag: "🇨🇳" };
  }

  // Arabic
  if (/[\u0600-\u06FF]/.test(text)) {
    return { code: "ar", label: "العربية", flag: "🇸🇦" };
  }

  // Japanese
  if (/[\u3040-\u30ff]/.test(text)) {
    return { code: "ja", label: "日本語", flag: "🇯🇵" };
  }

  // Default English
  return { code: "en", label: "English", flag: "🌐" };
}
