import React, { useMemo } from 'react';
import { RotateCcw } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import type { SentenceBuilderQuestion } from '../../types/curriculum';
import { shuffleArray } from '../../utils/quiz';

interface SentenceBuilderProps {
  question: SentenceBuilderQuestion;
  selectedIndices: number[];
  onChangeIndices: (next: number[]) => void;
  disabled?: boolean;
}

export const SentenceBuilder: React.FC<SentenceBuilderProps> = ({
  question,
  selectedIndices,
  onChangeIndices,
  disabled = false,
}) => {
  const { settings } = useApp();

  const shuffledTiles = useMemo(
    () => shuffleArray(question.tiles),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [question.id]
  );

  const handleAddTile = (tileIdx: number) => {
    if (disabled || selectedIndices.includes(tileIdx)) return;
    onChangeIndices([...selectedIndices, tileIdx]);
  };

  const handleRemovePosition = (posIdx: number) => {
    if (disabled) return;
    onChangeIndices(selectedIndices.filter((_, i) => i !== posIdx));
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
      <div className="card" style={{ padding: 16 }}>
        <div style={{ fontSize: 12, fontWeight: 700, color: 'var(--muted)' }}>
          TRANSLATE INTO SANSKRIT
        </div>
        <div style={{ fontSize: 19, fontWeight: 800, marginTop: 4 }}>
          “{question.meaning}”
        </div>
      </div>

      <div>
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            marginBottom: 6,
          }}
        >
          <span style={{ fontSize: 12, fontWeight: 700, color: 'var(--muted)' }}>
            YOUR SENTENCE
          </span>
          {selectedIndices.length > 0 && !disabled && (
            <button
              type="button"
              onClick={() => onChangeIndices([])}
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: 4,
                fontSize: 12,
                fontWeight: 700,
                color: 'var(--muted)',
              }}
            >
              <RotateCcw size={13} /> Clear
            </button>
          )}
        </div>

        <div className="tile-tray">
          {selectedIndices.length === 0 ? (
            <span style={{ fontSize: 13, color: 'var(--muted)' }}>
              Tap word tiles below in order...
            </span>
          ) : (
            selectedIndices.map((tileIdx, posIdx) => {
              const tile = shuffledTiles[tileIdx];
              if (!tile) return null;
              return (
                <button
                  key={`${tileIdx}-${posIdx}`}
                  type="button"
                  disabled={disabled}
                  onClick={() => handleRemovePosition(posIdx)}
                  className="word-tile placed"
                >
                  <span className="devanagari" style={{ fontSize: 18, fontWeight: 700 }}>
                    {tile.native}
                  </span>
                  {settings.showTransliteration && (
                    <span style={{ fontSize: 11, color: 'var(--primary-dark)' }}>
                      {tile.transliteration}
                    </span>
                  )}
                </button>
              );
            })
          )}
        </div>
      </div>

      <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, justifyContent: 'center' }}>
        {shuffledTiles.map((tile, tileIdx) => {
          const isUsed = selectedIndices.includes(tileIdx);
          return (
            <button
              key={`${tile.native}-${tileIdx}`}
              type="button"
              disabled={disabled || isUsed}
              onClick={() => handleAddTile(tileIdx)}
              className={`word-tile ${isUsed ? 'used' : ''}`}
            >
              <span className="devanagari" style={{ fontSize: 18, fontWeight: 700 }}>
                {tile.native}
              </span>
              {settings.showTransliteration && (
                <span style={{ fontSize: 11, color: 'var(--muted)' }}>
                  {tile.transliteration}
                </span>
              )}
            </button>
          );
        })}
      </div>
    </div>
  );
};
