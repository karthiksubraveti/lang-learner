import { SANSKRIT_AUDIO_MANIFEST } from '../data/languages/sanskrit/audioManifest';

let activeAudio: HTMLAudioElement | null = null;
let cachedVoices: SpeechSynthesisVoice[] = [];

if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
  const loadVoices = () => {
    cachedVoices = window.speechSynthesis.getVoices();
  };
  loadVoices();
  window.speechSynthesis.addEventListener?.('voiceschanged', loadVoices);
}

export function isSpeechSupported(): boolean {
  if (typeof window === 'undefined') return false;
  return (
    typeof Audio !== 'undefined' ||
    ('speechSynthesis' in window &&
      typeof SpeechSynthesisUtterance !== 'undefined')
  );
}

function hasWebSpeech(): boolean {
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
  if (activeAudio) {
    const prev = activeAudio;
    activeAudio = null;
    prev.onloadedmetadata = null;
    prev.onplaying = null;
    prev.onended = null;
    prev.onerror = null;
    try {
      prev.pause();
    } catch {
      // Ignore pause errors on unready audio elements
    }
  }
  if (hasWebSpeech()) {
    try {
      const synth = window.speechSynthesis;
      if (synth.speaking || synth.pending) {
        synth.cancel();
      }
    } catch {
      // Ignore Web Speech cancel errors
    }
  }
}

function speakWithWebSpeech(
  text: string,
  ttsLangs: string[],
  options: SpeakOptions
): boolean {
  if (!hasWebSpeech()) {
    options.onError?.();
    return false;
  }

  try {
    const synth = window.speechSynthesis;
    if (synth.speaking || synth.pending) {
      synth.cancel();
    }

    const cleaned = text.replace(/।/g, '.').replace(/\//g, ', ').trim();
    const utterance = new SpeechSynthesisUtterance(cleaned);
    const voices = cachedVoices.length ? cachedVoices : synth.getVoices();
    const matchedVoice = pickBestVoice(voices, ttsLangs);

    if (matchedVoice) {
      utterance.voice = matchedVoice;
      utterance.lang = matchedVoice.lang;
    } else {
      utterance.lang =
        ttsLangs.find((l) => l.includes('-')) ?? ttsLangs[0] ?? 'hi-IN';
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

export function speakText(
  text: string,
  ttsLangs: string[] = ['sa-IN', 'hi-IN'],
  options: SpeakOptions = {}
): boolean {
  const trimmed = text.trim();
  if (!trimmed) {
    options.onError?.();
    return false;
  }

  stopSpeaking();

  const audioUrl = SANSKRIT_AUDIO_MANIFEST[trimmed];
  if (audioUrl && typeof Audio !== 'undefined') {
    try {
      const rate = options.slow ? 0.72 : 1.0;
      const audio = new Audio(audioUrl);
      audio.setAttribute?.('playsinline', 'true');
      audio.preload = 'auto';
      audio.volume = 1.0;
      audio.muted = false;
      audio.defaultPlaybackRate = rate;
      audio.playbackRate = rate;

      const applyRate = () => {
        try {
          audio.playbackRate = rate;
        } catch {
          // Ignore playbackRate errors
        }
      };

      audio.onloadedmetadata = applyRate;
      audio.onplaying = () => {
        applyRate();
        options.onStart?.();
      };
      audio.onended = () => {
        if (activeAudio === audio) activeAudio = null;
        options.onEnd?.();
      };
      audio.onerror = () => {
        if (activeAudio === audio) activeAudio = null;
        speakWithWebSpeech(trimmed, ttsLangs, options);
      };

      activeAudio = audio;
      const playPromise = audio.play();
      if (playPromise && typeof playPromise.catch === 'function') {
        playPromise.catch(() => {
          if (activeAudio === audio) activeAudio = null;
          speakWithWebSpeech(trimmed, ttsLangs, options);
        });
      }
      return true;
    } catch {
      activeAudio = null;
      return speakWithWebSpeech(trimmed, ttsLangs, options);
    }
  }

  return speakWithWebSpeech(trimmed, ttsLangs, options);
}
