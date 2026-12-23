import React from 'react';
import { useApp } from '../../context/AppContext';
import type { TeachingItem } from '../../types/curriculum';
import { AudioButton } from '../common/AudioButton';

interface TeachingCardProps {
  item: TeachingItem;
}

export const TeachingCard: React.FC<TeachingCardProps> = ({ item }) => {
  const { settings } = useApp();
  const speakTarget = item.audioText ?? item.native;

  return (
    <div className="card" style={{ padding: 20 }}>
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: 8,
          marginBottom: 12,
        }}
      >
        {item.partOfSpeech ? (
          <span className="chip primary">{item.partOfSpeech}</span>
        ) : (
          <span />
        )}
        <div style={{ display: 'flex', gap: 8 }}>
          <AudioButton text={speakTarget} label="Listen" />
          <AudioButton text={speakTarget} slow />
        </div>
      </div>

      <div
        className="devanagari"
        style={{
          fontSize: item.native.length > 14 ? 26 : 34,
          fontWeight: 700,
          color: 'var(--ink)',
          marginBottom: 6,
          wordBreak: 'break-word',
        }}
      >
        {item.native}
      </div>

      {settings.showTransliteration && (
        <div
          style={{
            fontSize: 17,
            fontWeight: 600,
            color: 'var(--primary-dark)',
          }}
        >
          {item.transliteration}
        </div>
      )}

      {settings.showPhonetics && (
        <div style={{ fontSize: 13, color: 'var(--muted)', marginTop: 2 }}>
          Pronounced: <strong style={{ color: 'var(--ink)' }}>{item.phonetic}</strong>
        </div>
      )}

      <div
        style={{
          marginTop: 16,
          paddingTop: 14,
          borderTop: '1px solid var(--border)',
        }}
      >
        <div style={{ fontSize: 12, fontWeight: 700, color: 'var(--muted)', textTransform: 'uppercase', letterSpacing: '0.04em' }}>
          Meaning
        </div>
        <div style={{ fontSize: 20, fontWeight: 800, marginTop: 2 }}>
          {item.meaning}
        </div>
        {item.literal && (
          <div style={{ fontSize: 13, color: 'var(--muted)', marginTop: 4 }}>
            Literally: “{item.literal}”
          </div>
        )}
      </div>

      {item.breakdown && item.breakdown.length > 0 && (
        <div
          style={{
            marginTop: 14,
            paddingTop: 14,
            borderTop: '1px solid var(--border)',
          }}
        >
          <div style={{ fontSize: 12, fontWeight: 700, color: 'var(--muted)', marginBottom: 8 }}>
            WORD-BY-WORD BREAKDOWN
          </div>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
            {item.breakdown.map((part, idx) => (
              <div
                key={`${part.native}-${idx}`}
                style={{
                  background: 'var(--surface-soft)',
                  borderRadius: 'var(--radius-sm)',
                  padding: '8px 10px',
                  border: '1px solid var(--border)',
                }}
              >
                <div className="devanagari" style={{ fontSize: 16, fontWeight: 700 }}>
                  {part.native}
                </div>
                {settings.showTransliteration && (
                  <div style={{ fontSize: 11, color: 'var(--primary-dark)' }}>
                    {part.transliteration}
                  </div>
                )}
                <div style={{ fontSize: 12, fontWeight: 600, marginTop: 2 }}>
                  {part.meaning}
                </div>
                <div style={{ fontSize: 10, color: 'var(--muted)' }}>
                  {part.role}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {item.example && (
        <div
          style={{
            marginTop: 14,
            padding: 12,
            borderRadius: 'var(--radius-md)',
            background: 'var(--surface-soft)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: 10,
          }}
        >
          <div>
            <div style={{ fontSize: 11, fontWeight: 700, color: 'var(--muted)' }}>
              EXAMPLE
            </div>
            <div className="devanagari" style={{ fontSize: 17, fontWeight: 700 }}>
              {item.example.native}
            </div>
            {settings.showTransliteration && (
              <div style={{ fontSize: 12, color: 'var(--primary-dark)' }}>
                {item.example.transliteration}
              </div>
            )}
            <div style={{ fontSize: 13, color: 'var(--ink)', marginTop: 2 }}>
              {item.example.meaning}
            </div>
          </div>
          <AudioButton text={item.example.native} />
        </div>
      )}
    </div>
  );
};
