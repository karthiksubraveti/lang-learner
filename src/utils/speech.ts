import { SANSKRIT_AUDIO_MANIFEST } from '../data/languages/sanskrit/audioManifest';

let sharedAudio: HTMLAudioElement | null = null;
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
  if (sharedAudio) {
    sharedAudio.pause();
    sharedAudio.currentTime = 0;
  }
  if (hasWebSpeech()) {
    const synth = window.speechSynthesis;
    if (synth.speaking || synth.pending) {
      synth.cancel();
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
      if (!sharedAudio) {
        sharedAudio = new Audio();
        sharedAudio.setAttribute('playsinline', 'true');
      }

      const rate = options.slow ? 0.72 : 1.0;
      const audio = sharedAudio;
      audio.src = audioUrl;
      audio.defaultPlaybackRate = rate;
      audio.playbackRate = rate;

      const applyRate = () => {
        audio.playbackRate = rate;
      };

      audio.onloadedmetadata = applyRate;
      audio.onplaying = () => {
        applyRate();
        options.onStart?.();
      };
      audio.onended = () => options.onEnd?.();
      audio.onerror = () => {
        speakWithWebSpeech(trimmed, ttsLangs, options);
      };

      const playPromise = audio.play();
      if (playPromise && typeof playPromise.catch === 'function') {
        playPromise.catch(() => {
          speakWithWebSpeech(trimmed, ttsLangs, options);
        });
      }
      return true;
    } catch {
      return speakWithWebSpeech(trimmed, ttsLangs, options);
    }
  }

  return speakWithWebSpeech(trimmed, ttsLangs, options);
}
