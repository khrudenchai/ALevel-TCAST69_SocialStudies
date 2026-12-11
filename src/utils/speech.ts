// Web Speech API (TTS) helper for Thai language learning

import { soundEngine } from './sound';

let speechUnlocked = false;

export function unlockSpeech(): void {
  if (typeof window === 'undefined' || !('speechSynthesis' in window)) return;
  try {
    if (!speechUnlocked) {
      const silentUtterance = new SpeechSynthesisUtterance('');
      silentUtterance.lang = 'th-TH';
      silentUtterance.volume = 0;
      window.speechSynthesis.speak(silentUtterance);
      speechUnlocked = true;
    }
    if (window.speechSynthesis.paused) {
      window.speechSynthesis.resume();
    }
  } catch {
    // Ignore errors on unsupported browsers
  }
}

export function stopSpeech(): void {
  if (typeof window === 'undefined' || !('speechSynthesis' in window)) return;
  try {
    window.speechSynthesis.cancel();
  } catch {
    // Safe fallback
  }
}

function pickThaiVoice(): SpeechSynthesisVoice | null {
  if (typeof window === 'undefined' || !('speechSynthesis' in window)) return null;
  const voices = window.speechSynthesis.getVoices();
  if (!voices.length) return null;
  const exactThai = voices.find((v) => v.lang.toLowerCase() === 'th-th');
  if (exactThai) return exactThai;
  const partialThai = voices.find((v) => v.lang.toLowerCase().startsWith('th'));
  return partialThai || null;
}

export function speakThai(
  text: string,
  options?: { rate?: number; onEnd?: () => void }
): void {
  if (soundEngine.isMuted()) {
    options?.onEnd?.();
    return;
  }
  if (typeof window === 'undefined' || !('speechSynthesis' in window)) {
    options?.onEnd?.();
    return;
  }

  try {
    window.speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.lang = 'th-TH';
    utterance.rate = options?.rate ?? 1.0;
    utterance.pitch = 1.0;
    utterance.volume = 1.0;

    const thaiVoice = pickThaiVoice();
    if (thaiVoice) {
      utterance.voice = thaiVoice;
    }

    if (options?.onEnd) {
      utterance.onend = () => options.onEnd?.();
      utterance.onerror = () => options.onEnd?.();
    }

    window.speechSynthesis.speak(utterance);
  } catch {
    options?.onEnd?.();
  }
}
