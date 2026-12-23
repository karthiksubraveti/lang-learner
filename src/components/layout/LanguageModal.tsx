import React from 'react';
import { Check, Lock, X } from 'lucide-react';
import { useApp } from '../../context/AppContext';

interface LanguageModalProps {
  open: boolean;
  onClose: () => void;
}

export const LanguageModal: React.FC<LanguageModalProps> = ({
  open,
  onClose,
}) => {
  const { allLanguages, activeLanguage, setActiveLanguage } = useApp();

  if (!open) return null;

  return (
    <div className="modal-backdrop" onClick={onClose}>
      <div
        className="modal-sheet"
        onClick={(e) => e.stopPropagation()}
        role="dialog"
        aria-label="Choose language"
      >
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            marginBottom: 14,
          }}
        >
          <div>
            <h2 style={{ margin: 0, fontSize: 18 }}>Choose a Language</h2>
            <p style={{ margin: '2px 0 0', fontSize: 13, color: 'var(--muted)' }}>
              Starting with Sanskrit, expanding to more languages.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            style={{ padding: 8 }}
            aria-label="Close"
          >
            <X size={20} />
          </button>
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
          {allLanguages.map((lang) => {
            const isSelected = lang.id === activeLanguage.id;
            const isActive = lang.status === 'active';
            return (
              <button
                key={lang.id}
                type="button"
                disabled={!isActive}
                onClick={() => {
                  if (isActive) {
                    setActiveLanguage(lang.id);
                    onClose();
                  }
                }}
                className="card"
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  textAlign: 'left',
                  padding: '14px 16px',
                  borderColor: isSelected ? 'var(--primary)' : 'var(--border)',
                  background: isSelected ? 'var(--primary-soft)' : 'var(--surface)',
                  opacity: isActive ? 1 : 0.72,
                }}
              >
                <div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                    <span className="devanagari" style={{ fontSize: 18, fontWeight: 700 }}>
                      {lang.nativeName}
                    </span>
                    <span style={{ fontWeight: 700, fontSize: 15 }}>{lang.name}</span>
                  </div>
                  <div style={{ fontSize: 12, color: 'var(--muted)', marginTop: 2 }}>
                    {lang.tagline}
                  </div>
                </div>
                {isActive ? (
                  isSelected ? (
                    <span className="chip primary">
                      <Check size={14} /> Active
                    </span>
                  ) : null
                ) : (
                  <span className="chip">
                    <Lock size={12} /> Soon
                  </span>
                )}
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
};
