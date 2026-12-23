import React from 'react';
import { ChevronDown, Flame, Sparkles } from 'lucide-react';
import { useApp } from '../../context/AppContext';

interface TopBarProps {
  onOpenLanguageModal: () => void;
}

export const TopBar: React.FC<TopBarProps> = ({ onOpenLanguageModal }) => {
  const { activeLanguage, progress } = useApp();

  return (
    <header className="top-bar">
      <button
        type="button"
        className="lang-pill"
        onClick={onOpenLanguageModal}
        aria-label="Switch language"
      >
        <span className="devanagari" style={{ fontSize: 15 }}>
          {activeLanguage.nativeName}
        </span>
        <span style={{ color: 'var(--muted)', fontWeight: 600 }}>·</span>
        <span>{activeLanguage.name}</span>
        <ChevronDown size={15} color="var(--muted)" />
      </button>

      <div className="stats-row">
        <div className="stat-badge streak" title="Daily streak">
          <Flame size={15} fill="currentColor" />
          <span>{progress.streak}</span>
        </div>
        <div className="stat-badge xp" title="Total XP">
          <Sparkles size={15} />
          <span>{progress.xp} XP</span>
        </div>
      </div>
    </header>
  );
};
