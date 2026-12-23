import React, { useState } from 'react';
import { Eye, EyeOff } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import type { DialogueLine } from '../../types/curriculum';
import { AudioButton } from '../common/AudioButton';

interface DialogueCardProps {
  lines: DialogueLine[];
}

export const DialogueCard: React.FC<DialogueCardProps> = ({ lines }) => {
  const { settings } = useApp();
  const [showAllMeanings, setShowAllMeanings] = useState(true);

  return (
    <div className="card" style={{ padding: 18 }}>
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          marginBottom: 12,
        }}
      >
        <div>
          <span className="chip primary">Mini Conversation</span>
          <h3 style={{ margin: '6px 0 0', fontSize: 17 }}>
            Listen &amp; Follow Along
          </h3>
        </div>
        <button
          type="button"
          className="chip"
          onClick={() => setShowAllMeanings((v) => !v)}
          style={{ minHeight: 34 }}
        >
          {showAllMeanings ? <EyeOff size={14} /> : <Eye size={14} />}
          <span>{showAllMeanings ? 'Hide English' : 'Show English'}</span>
        </button>
      </div>

      <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
        {lines.map((line, idx) => {
          const isEven = idx % 2 === 0;
          return (
            <div
              key={idx}
              style={{
                padding: 12,
                borderRadius: 'var(--radius-md)',
                background: isEven ? 'var(--surface-soft)' : 'var(--primary-soft)',
                border: '1px solid var(--border)',
              }}
            >
              <div
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  marginBottom: 4,
                }}
              >
                <span
                  className="devanagari"
                  style={{ fontSize: 12, fontWeight: 700, color: 'var(--muted)' }}
                >
                  {line.speaker}
                </span>
                <AudioButton text={line.native} />
              </div>

              <div className="devanagari" style={{ fontSize: 18, fontWeight: 700 }}>
                {line.native}
              </div>

              {settings.showTransliteration && (
                <div style={{ fontSize: 13, color: 'var(--primary-dark)', marginTop: 2 }}>
                  {line.transliteration}
                </div>
              )}

              {showAllMeanings && (
                <div style={{ fontSize: 13, color: 'var(--ink)', marginTop: 4 }}>
                  {line.meaning}
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
};
