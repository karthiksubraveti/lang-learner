export function isSpeechSupported(): boolean {
  return (
    typeof window !== 'undefined' &&
    'speechSynthesis' in window &&
    typeof SpeechSynthesisUtterance !== 'undefined'
  );
}

function pickBestVoice(
  voices: SpeechSynthesisVoice[],
  preferredLangs: string[]
): SpeechSynthesisVoice | undefined {
  for (const lang of preferredLangs) {
    const exact = voices.find(
      (v) => v.lang.toLowerCase() === lang.toLowerCase()
    );
    if (exact) return exact;

    const prefix = lang.split('-')[0].toLowerCase();
    const partial = voices.find((v) =>
      v.lang.toLowerCase().startsWith(prefix)
    );
    if (partial) return partial;
  }
  return undefined;
}

export interface SpeakOptions {
  slow?: boolean;
  onStart?: () => void;
  onEnd?: () => void;
  onError?: () => void;
}

export function stopSpeaking(): void {
  if (!isSpeechSupported()) return;
  window.speechSynthesis.cancel();
}

export function speakText(
  text: string,
  ttsLangs: string[] = ['sa-IN', 'hi-IN'],
  options: SpeakOptions = {}
): boolean {
  if (!isSpeechSupported() || !text.trim()) {
    options.onError?.();
    return false;
  }

  try {
    const synth = window.speechSynthesis;
    synth.cancel();

    const utterance = new SpeechSynthesisUtterance(text);
    const voices = synth.getVoices();
    const matchedVoice = pickBestVoice(voices, ttsLangs);

    if (matchedVoice) {
      utterance.voice = matchedVoice;
      utterance.lang = matchedVoice.lang;
    } else {
      utterance.lang = ttsLangs[ttsLangs.length - 1] ?? 'hi-IN';
    }

    utterance.rate = options.slow ? 0.68 : 0.92;
    utterance.pitch = 1.0;

    utterance.onstart = () => options.onStart?.();
    utterance.onend = () => options.onEnd?.();
    utterance.onerror = () => options.onError?.();

    synth.speak(utterance);
    return true;
  } catch {
    options.onError?.();
    return false;
  }
}
