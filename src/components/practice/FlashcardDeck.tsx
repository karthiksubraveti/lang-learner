import React, { useState } from 'react';
import { Check, RotateCw, X } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import type { TeachingItem } from '../../types/curriculum';
import { AudioButton } from '../common/AudioButton';
import { ProgressBar } from '../common/ProgressBar';

interface FlashcardDeckProps {
  items: TeachingItem[];
  onClose: () => void;
}

export const FlashcardDeck: React.FC<FlashcardDeckProps> = ({
  items,
  onClose,
}) => {
  const { settings, progress, toggleMastered, addPracticeXp } = useApp();
  const [index, setIndex] = useState(0);
  const [flipped, setFlipped] = useState(false);

  const current = items[index];

  if (!current) {
    return (
      <div className="overlay-screen">
        <div className="overlay-body" style={{ justifyContent: 'center', textAlign: 'center' }}>
          <div className="card" style={{ padding: 24 }}>
            <h2 style={{ margin: '0 0 8px' }}>Deck Complete!</h2>
            <p style={{ margin: '0 0 16px', color: 'var(--muted)' }}>
              You reviewed {items.length} cards.
            </p>
            <button type="button" className="btn btn-primary btn-full" onClick={onClose}>
              Back to Practice
            </button>
          </div>
        </div>
      </div>
    );
  }

  const isMastered = progress.masteredItemIds.includes(current.id);

  const advance = (markMastered: boolean) => {
    if (markMastered && !isMastered) {
      toggleMastered(current.id);
    }
    if (index + 1 === items.length) {
      addPracticeXp(15);
    }
    setFlipped(false);
    setIndex((i) => i + 1);
  };

  return (
    <div className="overlay-screen">
      <div className="overlay-header">
        <button type="button" onClick={onClose} style={{ padding: 6 }} aria-label="Close">
          <X size={22} />
        </button>
        <div style={{ flex: 1 }}>
          <ProgressBar value={index + 1} max={items.length} height={8} />
        </div>
        <span style={{ fontSize: 12, fontWeight: 700, color: 'var(--muted)' }}>
          {index + 1}/{items.length}
        </span>
      </div>

      <div className="overlay-body" style={{ justifyContent: 'center' }}>
        <div
          role="button"
          tabIndex={0}
          onClick={() => setFlipped((f) => !f)}
          onKeyDown={(e) => {
            if (e.key === 'Enter' || e.key === ' ') setFlipped((f) => !f);
          }}
          className="card"
          style={{
            minHeight: 280,
            padding: 24,
            display: 'flex',
            flexDirection: 'column',
            justifyContent: 'center',
            alignItems: 'center',
            textAlign: 'center',
            cursor: 'pointer',
          }}
        >
          <div style={{ marginBottom: 14 }}>
            <AudioButton text={current.audioText ?? current.native} />
          </div>

          <div className="devanagari" style={{ fontSize: 34, fontWeight: 700 }}>
            {current.native}
          </div>

          {flipped ? (
            <div style={{ marginTop: 16, width: '100%' }}>
              {settings.showTransliteration && (
                <div style={{ fontSize: 16, fontWeight: 600, color: 'var(--primary-dark)' }}>
                  {current.transliteration}
                </div>
              )}
              <div style={{ fontSize: 22, fontWeight: 800, marginTop: 8 }}>
                {current.meaning}
              </div>
              {settings.showPhonetics && (
                <div style={{ fontSize: 13, color: 'var(--muted)', marginTop: 4 }}>
                  Pronounced: {current.phonetic}
                </div>
              )}
            </div>
          ) : (
            <div
              style={{
                marginTop: 20,
                display: 'inline-flex',
                alignItems: 'center',
                gap: 6,
                fontSize: 13,
                color: 'var(--muted)',
                fontWeight: 600,
              }}
            >
              <RotateCw size={14} /> Tap card to reveal meaning
            </div>
          )}
        </div>
      </div>

      <div className="overlay-footer" style={{ display: 'flex', gap: 10 }}>
        <button
          type="button"
          className="btn btn-secondary"
          style={{ flex: 1 }}
          onClick={() => advance(false)}
        >
          Still Learning
        </button>
        <button
          type="button"
          className="btn btn-primary"
          style={{ flex: 1 }}
          onClick={() => advance(true)}
        >
          <Check size={17} /> Got It!
        </button>
      </div>
    </div>
  );
};
