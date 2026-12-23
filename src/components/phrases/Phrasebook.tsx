import React, { useMemo, useState } from 'react';
import { Search, Star } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { getAllTeachingItems } from '../../data/languages';
import { AudioButton } from '../common/AudioButton';

export const Phrasebook: React.FC = () => {
  const { activeLanguage, progress, settings, toggleMastered } = useApp();
  const [query, setQuery] = useState('');
  const [unitFilter, setUnitFilter] = useState<string>('all');

  const items = useMemo(
    () => getAllTeachingItems(activeLanguage),
    [activeLanguage]
  );

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return items.filter((item) => {
      if (unitFilter !== 'all' && item.unitId !== unitFilter) return false;
      if (!q) return true;
      return (
        item.native.toLowerCase().includes(q) ||
        item.transliteration.toLowerCase().includes(q) ||
        item.meaning.toLowerCase().includes(q) ||
        item.phonetic.toLowerCase().includes(q)
      );
    });
  }, [items, query, unitFilter]);

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
      <div>
        <h1 style={{ margin: 0, fontSize: 22, fontWeight: 800 }}>Phrasebook</h1>
        <p style={{ margin: '4px 0 0', fontSize: 13, color: 'var(--muted)' }}>
          {items.length} words &amp; spoken sentences in {activeLanguage.name}.
        </p>
      </div>

      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          gap: 8,
          background: 'var(--surface)',
          border: '1.5px solid var(--border)',
          borderRadius: 'var(--radius-md)',
          padding: '10px 12px',
        }}
      >
        <Search size={18} color="var(--muted)" />
        <input
          type="search"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Search Sanskrit, IAST, or English..."
          style={{
            border: 'none',
            outline: 'none',
            width: '100%',
            fontSize: 14,
            background: 'transparent',
            color: 'var(--ink)',
          }}
        />
      </div>

      <div style={{ display: 'flex', gap: 6, overflowX: 'auto', paddingBottom: 2 }}>
        <button
          type="button"
          className={`chip ${unitFilter === 'all' ? 'primary' : ''}`}
          style={{ minHeight: 34, whiteSpace: 'nowrap' }}
          onClick={() => setUnitFilter('all')}
        >
          All
        </button>
        {activeLanguage.units.map((u) => (
          <button
            key={u.id}
            type="button"
            className={`chip ${unitFilter === u.id ? 'primary' : ''}`}
            style={{ minHeight: 34, whiteSpace: 'nowrap' }}
            onClick={() => setUnitFilter(u.id)}
          >
            Unit {u.order}
          </button>
        ))}
      </div>

      <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
        {filtered.map((item) => {
          const mastered = progress.masteredItemIds.includes(item.id);
          return (
            <div
              key={item.id}
              className="card"
              style={{
                padding: '12px 14px',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                gap: 10,
              }}
            >
              <div style={{ flex: 1 }}>
                <div className="devanagari" style={{ fontSize: 19, fontWeight: 700 }}>
                  {item.native}
                </div>
                {settings.showTransliteration && (
                  <div style={{ fontSize: 12, color: 'var(--primary-dark)', fontWeight: 600 }}>
                    {item.transliteration}
                  </div>
                )}
                <div style={{ fontSize: 14, fontWeight: 600, marginTop: 2 }}>
                  {item.meaning}
                </div>
              </div>

              <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                <button
                  type="button"
                  onClick={() => toggleMastered(item.id)}
                  style={{ padding: 8 }}
                  aria-label={mastered ? 'Unmark mastered' : 'Mark mastered'}
                >
                  <Star
                    size={18}
                    color={mastered ? 'var(--gold)' : 'var(--muted)'}
                    fill={mastered ? 'var(--gold)' : 'none'}
                  />
                </button>
                <AudioButton text={item.audioText ?? item.native} />
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
