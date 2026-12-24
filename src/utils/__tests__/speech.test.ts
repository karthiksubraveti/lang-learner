import { describe, expect, it, vi } from 'vitest';
import { speakText, stopSpeaking } from '../speech';

describe('speech utilities', () => {
  it('handles empty text and stopSpeaking safely in Node', () => {
    const onError = vi.fn();
    expect(speakText('   ', ['sa-IN'], { onError })).toBe(false);
    expect(onError).toHaveBeenCalledTimes(1);
    expect(() => stopSpeaking()).not.toThrow();
  });

  it('plays manifest audio cleanly without throwing on rapid repeat calls', () => {
    const playMock = vi.fn().mockResolvedValue(undefined);
    const pauseMock = vi.fn();

    class MockAudio {
      src: string;
      preload = '';
      volume = 1;
      muted = false;
      defaultPlaybackRate = 1;
      playbackRate = 1;
      onloadedmetadata: (() => void) | null = null;
      onplaying: (() => void) | null = null;
      onended: (() => void) | null = null;
      onerror: (() => void) | null = null;
      constructor(src: string) {
        this.src = src;
      }
      setAttribute() {}
      play = playMock;
      pause = pauseMock;
    }

    vi.stubGlobal('Audio', MockAudio);
    expect(speakText('रामः', ['sa-IN'])).toBe(true);
    expect(speakText('नमः', ['sa-IN'], { slow: true })).toBe(true);
    expect(playMock).toHaveBeenCalledTimes(2);
    expect(pauseMock).toHaveBeenCalledTimes(1);
    vi.unstubAllGlobals();
  });
});
