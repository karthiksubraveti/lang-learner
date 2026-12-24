import React, { useState } from 'react';
import { Award, Flame, RotateCcw, Sparkles } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { getAllLessons } from '../../data/languages';
import type { DifficultyTier } from '../../types/curriculum';
import { ProgressBar } from '../common/ProgressBar';

export const ProfileView: React.FC = () => {
  const { activeLanguage, progress, settings, updateSettings, resetProgress } =
    useApp();
  const [confirmReset, setConfirmReset] = useState(false);

  const totalLessons = getAllLessons(activeLanguage).length;
  const completedLessons = Object.values(progress.lessons).filter(
    (l) => l.completed
  ).length;
  const medalsEarned = Object.values(progress.unitExams ?? {}).filter(
    (e) => e.medal && e.medal !== 'none'
  ).length;

  const tierStats = (['beginner', 'intermediate', 'advanced'] as DifficultyTier[]).map(
    (tier) => {
      const lessons = activeLanguage.units
        .filter((u) => u.tier === tier)
        .flatMap((u) => u.lessons);
      const done = lessons.filter((l) => progress.lessons[l.id]?.completed).length;
      return { tier, done, total: lessons.length };
    }
  );

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
      <div>
        <h1 style={{ margin: 0, fontSize: 22, fontWeight: 800 }}>Your Profile</h1>
        <p style={{ margin: '4px 0 0', fontSize: 13, color: 'var(--muted)' }}>
          100% free, offline-friendly progress saved on your device.
        </p>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: 10 }}>
        <div className="card" style={{ padding: 14 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 6, color: 'var(--gold)' }}>
            <Sparkles size={18} />
            <span style={{ fontSize: 12, fontWeight: 700, color: 'var(--muted)' }}>TOTAL XP</span>
          </div>
          <div style={{ fontSize: 24, fontWeight: 800, marginTop: 4 }}>{progress.xp}</div>
        </div>

        <div className="card" style={{ padding: 14 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 6, color: 'var(--primary)' }}>
            <Flame size={18} />
            <span style={{ fontSize: 12, fontWeight: 700, color: 'var(--muted)' }}>DAY STREAK</span>
          </div>
          <div style={{ fontSize: 24, fontWeight: 800, marginTop: 4 }}>{progress.streak}</div>
        </div>

        <div className="card" style={{ padding: 14 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 6, color: 'var(--success)' }}>
            <Award size={18} />
            <span style={{ fontSize: 12, fontWeight: 700, color: 'var(--muted)' }}>LESSONS</span>
          </div>
          <div style={{ fontSize: 24, fontWeight: 800, marginTop: 4 }}>
            {completedLessons}/{totalLessons}
          </div>
        </div>

        <div className="card" style={{ padding: 14 }}>
          <div style={{ fontSize: 12, fontWeight: 700, color: 'var(--muted)' }}>
            BLITZ BEST · MEDALS
          </div>
          <div style={{ fontSize: 20, fontWeight: 800, marginTop: 4 }}>
            {progress.blitzHighScore ?? 0}/12 · {medalsEarned}
          </div>
        </div>
      </div>

      <div className="card" style={{ padding: 16, display: 'flex', flexDirection: 'column', gap: 10 }}>
        <div style={{ fontSize: 13, fontWeight: 800 }}>Tier Mastery</div>
        {tierStats.map((t) => (
          <div key={t.tier}>
            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 12, fontWeight: 700, marginBottom: 4, textTransform: 'capitalize' }}>
              <span>{t.tier}</span>
              <span style={{ color: 'var(--muted)' }}>{t.done}/{t.total}</span>
            </div>
            <ProgressBar value={t.done} max={t.total} height={7} />
          </div>
        ))}
      </div>

      <div className="card" style={{ padding: '6px 16px' }}>
        <div className="toggle-row">
          <div>
            <div style={{ fontWeight: 700, fontSize: 14 }}>Show IAST Transliteration</div>
            <div style={{ fontSize: 12, color: 'var(--muted)' }}>Display Latin script with diacritics</div>
          </div>
          <button
            type="button"
            className={`switch ${settings.showTransliteration ? 'on' : ''}`}
            onClick={() => updateSettings({ showTransliteration: !settings.showTransliteration })}
            aria-label="Toggle transliteration"
          />
        </div>

        <div className="toggle-row">
          <div>
            <div style={{ fontWeight: 700, fontSize: 14 }}>Show Phonetic Guide</div>
            <div style={{ fontSize: 12, color: 'var(--muted)' }}>Plain-English pronunciation hints</div>
          </div>
          <button
            type="button"
            className={`switch ${settings.showPhonetics ? 'on' : ''}`}
            onClick={() => updateSettings({ showPhonetics: !settings.showPhonetics })}
            aria-label="Toggle phonetic guide"
          />
        </div>

        <div className="toggle-row">
          <div>
            <div style={{ fontWeight: 700, fontSize: 14 }}>Slow Audio Mode</div>
            <div style={{ fontSize: 12, color: 'var(--muted)' }}>Speak Sanskrit words more slowly by default</div>
          </div>
          <button
            type="button"
            className={`switch ${settings.slowAudio ? 'on' : ''}`}
            onClick={() => updateSettings({ slowAudio: !settings.slowAudio })}
            aria-label="Toggle slow audio"
          />
        </div>
      </div>

      <div className="card" style={{ padding: 16 }}>
        {!confirmReset ? (
          <button type="button" className="btn btn-secondary btn-full" onClick={() => setConfirmReset(true)}>
            <RotateCcw size={16} /> Reset Learning Progress
          </button>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
            <div style={{ fontSize: 13, fontWeight: 700, color: 'var(--danger)' }}>
              Are you sure? This clears your XP, streak, and completed lessons.
            </div>
            <div style={{ display: 'flex', gap: 8 }}>
              <button type="button" className="btn btn-secondary" style={{ flex: 1 }} onClick={() => setConfirmReset(false)}>
                Cancel
              </button>
              <button
                type="button"
                className="btn"
                style={{ flex: 1, background: 'var(--danger)', color: '#FFFFFF' }}
                onClick={() => {
                  resetProgress();
                  setConfirmReset(false);
                }}
              >
                Confirm Reset
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
