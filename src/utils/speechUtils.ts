// Speech to Text (SpeechRecognition) & Text to Speech (speechSynthesis)

export interface SpeechRecognitionResult {
  transcript: string;
  isFinal: boolean;
}

export function isSpeechRecognitionSupported(): boolean {
  return typeof window !== "undefined" && ("SpeechRecognition" in window || "webkitSpeechRecognition" in window);
}

export function createSpeechRecognizer(
  onResult: (text: string) => void,
  onError: (err: any) => void,
  onEnd: () => void,
  lang: string = "kk-KZ"
) {
  if (!isSpeechRecognitionSupported()) {
    throw new Error("Speech recognition is not supported in this browser.");
  }

  const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
  const recognition = new SpeechRecognition();

  recognition.continuous = false;
  recognition.interimResults = true;
  recognition.lang = lang;

  recognition.onresult = (event: any) => {
    let current = "";
    for (let i = event.resultIndex; i < event.results.length; i++) {
      current += event.results[i][0].transcript;
    }
    onResult(current);
  };

  recognition.onerror = (event: any) => {
    onError(event.error);
  };

  recognition.onend = () => {
    onEnd();
  };

  return recognition;
}

// Text to Speech
export function speakText(text: string, lang: string = "auto", onEnd?: () => void): SpeechSynthesisUtterance | null {
  if (typeof window === "undefined" || !("speechSynthesis" in window)) {
    return null;
  }

  window.speechSynthesis.cancel(); // Stop any previous speech

  // Strip code blocks and markdown symbols for natural audio
  const cleanText = text
    .replace(/```[\s\S]*?```/g, "Code snippet omitted.")
    .replace(/`([^`]+)`/g, "$1")
    .replace(/[#*_~>]/g, "")
    .trim();

  if (!cleanText) return null;

  const utterance = new SpeechSynthesisUtterance(cleanText);

  // Auto-detect language if requested
  if (lang === "auto") {
    // Detect Cyrillic (Kazakh/Russian) vs English
    const cyrillicMatch = cleanText.match(/[\u0400-\u04FF]/g);
    if (cyrillicMatch && cyrillicMatch.length > cleanText.length * 0.3) {
      utterance.lang = "ru-RU"; // Fallback Russian voice for Cyrillic
    } else {
      utterance.lang = "en-US";
    }
  } else {
    utterance.lang = lang;
  }

  utterance.rate = 1.0;
  utterance.pitch = 1.0;

  if (onEnd) {
    utterance.onend = onEnd;
    utterance.onerror = onEnd;
  }

  window.speechSynthesis.speak(utterance);
  return utterance;
}

export function stopSpeaking() {
  if (typeof window !== "undefined" && "speechSynthesis" in window) {
    window.speechSynthesis.cancel();
  }
}
