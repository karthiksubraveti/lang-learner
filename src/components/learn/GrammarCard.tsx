import React from 'react';
import { Lightbulb } from 'lucide-react';
import type { GrammarNote } from '../../types/curriculum';

interface GrammarCardProps {
  note: GrammarNote;
}

export const GrammarCard: React.FC<GrammarCardProps> = ({ note }) => {
  return (
    <div
      className="card"
      style={{
        padding: 20,
        borderColor: 'rgba(29, 104, 104, 0.25)',
      }}
    >
      <span className="chip teal" style={{ marginBottom: 10 }}>
        Grammar Spotlight
      </span>
      <h3 style={{ margin: '0 0 8px', fontSize: 18, color: 'var(--teal)' }}>
        {note.title}
      </h3>
      <p style={{ margin: 0, fontSize: 14, color: 'var(--ink)', lineHeight: 1.6 }}>
        {note.explanation}
      </p>

      {note.table && (
        <div style={{ overflowX: 'auto', marginTop: 12 }}>
          <table className="grammar-table">
            <thead>
              <tr>
                {note.table.headers.map((h) => (
                  <th key={h}>{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {note.table.rows.map((row, rIdx) => (
                <tr key={rIdx}>
                  {row.map((cell, cIdx) => (
                    <td key={cIdx} className="devanagari">
                      {cell}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {note.tip && (
        <div
          style={{
            marginTop: 14,
            padding: 12,
            borderRadius: 'var(--radius-md)',
            background: 'var(--gold-soft)',
            display: 'flex',
            gap: 10,
            alignItems: 'flex-start',
            fontSize: 13,
          }}
        >
          <Lightbulb size={18} color="#9A6307" style={{ flexShrink: 0, marginTop: 2 }} />
          <span>{note.tip}</span>
        </div>
      )}
    </div>
  );
};
