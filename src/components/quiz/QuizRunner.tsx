import React, { useEffect, useMemo, useState } from 'react';
import { CheckCircle2, Flame, Heart, Lightbulb, Timer, X, XCircle } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import type { DifficultyTier, QuizQuestion } from '../../types/curriculum';
import { checkQuizAnswer, shuffleArray, type QuizAnswerPayload } from '../../utils/quiz';
import { AudioButton } from '../common/AudioButton';
import { ProgressBar } from '../common/ProgressBar';
import { SentenceBuilder } from './SentenceBuilder';

export interface QuizCompletionResult {
  score: number;
  total: number;
  missed: QuizQuestion[];
  answeredCorrectlyIds: string[];
  maxCombo: number;
  timedOut: boolean;
  heartsLeft: number;
}

interface QuizRunnerProps {
  title: string;
  questions: QuizQuestion[];
  tier?: DifficultyTier;
  competitive?: boolean;
  onClose: () => void;
  onComplete: (result: QuizCompletionResult) => void;
}

export const QuizRunner: React.FC<QuizRunnerProps> = ({
  title,
  questions,
  tier = 'beginner',
  competitive = false,
  onClose,
  onComplete,
}) => {
  const { settings } = useApp();
  const [index, setIndex] = useState(0);
  const [selectedOption, setSelectedOption] = useState<string | null>(null);
  const [selectedTileIndices, setSelectedTileIndices] = useState<number[]>([]);
  const [errorTokenIdx, setErrorTokenIdx] = useState<number | null>(null);
  const [typedText, setTypedText] = useState('');
  const [submitted, setSubmitted] = useState(false);
  const [isCorrect, setIsCorrect] = useState(false);
  const [score, setScore] = useState(0);
  const [missed, setMissed] = useState<QuizQuestion[]>([]);
  const [answeredCorrectlyIds, setAnsweredCorrectlyIds] = useState<string[]>([]);
  const [combo, setCombo] = useState(0);
  const [maxCombo, setMaxCombo] = useState(0);
  const [hearts, setHearts] = useState(3);
  const [timeLeft, setTimeLeft] = useState(20);
  const [showHint, setShowHint] = useState(false);

  const question = questions[index];
  const hideSublabelsDefault =
    tier === 'intermediate' ||
    tier === 'advanced' ||
    (question &&
      (question.type === 'multiple-choice' || question.type === 'fill-blank') &&
      question.hideSublabels);

  const sbShuffledTiles = useMemo(() => {
    if (
      !question ||
      (question.type !== 'sentence-builder' && question.type !== 'audio-builder')
    ) {
      return [];
    }
    return shuffleArray(question.tiles);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [question?.id]);

  // 20s per-question timer in competitive mode
  useEffect(() => {
    if (!competitive || submitted || !question) return;
    if (timeLeft <= 0) {
      setIsCorrect(false);
      setSubmitted(true);
      setCombo(0);
      setHearts((h) => Math.max(0, h - 1));
      setMissed((m) => [...m, question]);
      return;
    }
    const id = window.setTimeout(() => setTimeLeft((t) => t - 1), 1000);
    return () => window.clearTimeout(id);
  }, [competitive, submitted, timeLeft, question]);

  if (!question) return null;

  const canCheck = (() => {
    if (question.type === 'sentence-builder' || question.type === 'audio-builder') {
      return selectedTileIndices.length > 0;
    }
    if (question.type === 'error-correction') {
      return errorTokenIdx !== null && selectedOption !== null;
    }
    if (question.type === 'type-answer') {
      return typedText.trim().length > 0;
    }
    return selectedOption !== null;
  })();

  const handleCheck = () => {
    if (!canCheck || submitted) return;

    let answer: QuizAnswerPayload;
    if (question.type === 'sentence-builder' || question.type === 'audio-builder') {
      answer = selectedTileIndices
        .map((i) => sbShuffledTiles[i]?.native ?? '')
        .filter(Boolean);
    } else if (question.type === 'error-correction') {
      answer = {
        tokenIndex: errorTokenIdx ?? -1,
        optionId: selectedOption ?? '',
      };
    } else if (question.type === 'type-answer') {
      answer = typedText;
    } else {
      answer = selectedOption ?? '';
    }

    const correct = checkQuizAnswer(question, answer);
    setIsCorrect(correct);
    setSubmitted(true);
    if (correct) {
      setScore((s) => s + 1);
      setAnsweredCorrectlyIds((ids) => [...ids, question.id]);
      setCombo((c) => {
        const next = c + 1;
        setMaxCombo((m) => Math.max(m, next));
        return next;
      });
    } else {
      setCombo(0);
      if (competitive) setHearts((h) => Math.max(0, h - 1));
      setMissed((m) => [...m, question]);
    }
  };

  const handleNext = () => {
    const outOfHearts = competitive && hearts <= 0;
    if (!outOfHearts && index + 1 < questions.length) {
      setIndex((i) => i + 1);
      setSelectedOption(null);
      setSelectedTileIndices([]);
      setErrorTokenIdx(null);
      setTypedText('');
      setSubmitted(false);
      setIsCorrect(false);
      setTimeLeft(20);
      setShowHint(false);
    } else {
      onComplete({
        score,
        total: questions.length,
        missed,
        answeredCorrectlyIds,
        maxCombo,
        timedOut: outOfHearts,
        heartsLeft: hearts,
      });
    }
  };

  const showSub = settings.showTransliteration && (!hideSublabelsDefault || showHint);

  return (
    <div className="overlay-screen">
      <div className="overlay-header">
        <button type="button" onClick={onClose} style={{ padding: 6 }} aria-label="Close quiz">
          <X size={22} />
        </button>
        <div style={{ flex: 1 }}>
          <ProgressBar value={index + 1} max={questions.length} height={8} />
        </div>
        {competitive ? (
          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <span className="hud-pill hearts">
              <Heart size={13} fill="currentColor" /> {hearts}
            </span>
            <span className={`hud-pill timer ${timeLeft <= 5 ? 'urgent' : ''}`}>
              <Timer size={13} /> {timeLeft}s
            </span>
            {combo >= 2 && (
              <span className="hud-pill combo">
                <Flame size={13} fill="currentColor" /> {combo}x
              </span>
            )}
          </div>
        ) : (
          <span style={{ fontSize: 12, fontWeight: 700, color: 'var(--muted)' }}>
            {index + 1}/{questions.length}
          </span>
        )}
      </div>

      <div className="overlay-body">
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
          <span style={{ fontSize: 12, fontWeight: 700, color: 'var(--muted)' }}>{title}</span>
          {hideSublabelsDefault && !submitted && (
            <button
              type="button"
              className="chip"
              onClick={() => setShowHint((h) => !h)}
              style={{ minHeight: 28, fontSize: 11 }}
            >
              <Lightbulb size={12} /> {showHint ? 'Hide IAST' : 'Hint'}
            </button>
          )}
        </div>

        <h2 style={{ margin: 0, fontSize: 19, fontWeight: 800 }}>{question.prompt}</h2>

        {(question.type === 'multiple-choice' || question.type === 'audio-choice') && (
          <>
            {question.type === 'audio-choice' ? (
              <div className="card audio-prompt-card">
                <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                  <AudioButton text={question.audioText} label="Play Sanskrit" />
                  <AudioButton text={question.audioText} slow />
                </div>
                {submitted && (
                  <div style={{ marginTop: 10 }}>
                    <div className="devanagari" style={{ fontSize: 22, fontWeight: 700 }}>
                      {question.revealNative}
                    </div>
                    <div style={{ fontSize: 13, color: 'var(--primary-dark)' }}>
                      {question.revealTransliteration}
                    </div>
                  </div>
                )}
              </div>
            ) : (
              (question.promptNative || question.audioText) && (
                <div
                  className="card"
                  style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 12 }}
                >
                  <div>
                    {question.promptNative && (
                      <div className="devanagari" style={{ fontSize: 28, fontWeight: 700 }}>
                        {question.promptNative}
                      </div>
                    )}
                    {showSub && question.promptTransliteration && (
                      <div style={{ fontSize: 14, color: 'var(--primary-dark)' }}>
                        {question.promptTransliteration}
                      </div>
                    )}
                  </div>
                  {question.audioText && <AudioButton text={question.audioText} />}
                </div>
              )
            )}

            <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
              {question.options.map((opt) => {
                const isSelected = selectedOption === opt.id;
                const isAnswer = opt.id === question.correctOptionId;
                let cls = 'option-btn';
                if (submitted) {
                  if (isAnswer) cls += ' correct';
                  else if (isSelected) cls += ' wrong';
                } else if (isSelected) {
                  cls += ' selected';
                }
                return (
                  <button
                    key={opt.id}
                    type="button"
                    disabled={submitted}
                    onClick={() => setSelectedOption(opt.id)}
                    className={cls}
                  >
                    <div>
                      <div className="devanagari" style={{ fontSize: 17, fontWeight: 700 }}>
                        {opt.label}
                      </div>
                      {showSub && opt.sublabel && (
                        <div style={{ fontSize: 12, color: 'var(--muted)' }}>{opt.sublabel}</div>
                      )}
                    </div>
                  </button>
                );
              })}
            </div>
          </>
        )}

        {question.type === 'fill-blank' && (
          <>
            <div className="card" style={{ padding: 18 }}>
              <div className="devanagari" style={{ fontSize: 22, fontWeight: 700 }}>
                {question.sentenceBefore}
                <span
                  style={{
                    display: 'inline-block',
                    minWidth: 54,
                    borderBottom: '2.5px solid var(--primary)',
                    textAlign: 'center',
                    color: 'var(--primary-dark)',
                    margin: '0 4px',
                  }}
                >
                  {selectedOption
                    ? question.options.find((o) => o.id === selectedOption)?.label
                    : '___'}
                </span>
                {question.sentenceAfter}
              </div>
              {showSub && question.transliterationHint && (
                <div style={{ fontSize: 13, color: 'var(--muted)', marginTop: 6 }}>
                  {question.transliterationHint}
                </div>
              )}
              <div style={{ fontSize: 14, fontWeight: 600, marginTop: 8 }}>
                “{question.translation}”
              </div>
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
              {question.options.map((opt) => {
                const isSelected = selectedOption === opt.id;
                const isAnswer = opt.id === question.correctOptionId;
                let cls = 'option-btn';
                if (submitted) {
                  if (isAnswer) cls += ' correct';
                  else if (isSelected) cls += ' wrong';
                } else if (isSelected) {
                  cls += ' selected';
                }
                return (
                  <button
                    key={opt.id}
                    type="button"
                    disabled={submitted}
                    onClick={() => setSelectedOption(opt.id)}
                    className={cls}
                  >
                    <div>
                      <div className="devanagari" style={{ fontSize: 17, fontWeight: 700 }}>
                        {opt.label}
                      </div>
                      {showSub && opt.sublabel && (
                        <div style={{ fontSize: 12, color: 'var(--muted)' }}>{opt.sublabel}</div>
                      )}
                    </div>
                  </button>
                );
              })}
            </div>
          </>
        )}

        {(question.type === 'sentence-builder' || question.type === 'audio-builder') && (
          <>
            {question.type === 'audio-builder' && (
              <div className="card audio-prompt-card">
                <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                  <AudioButton text={question.audioText} label="Listen & Build" />
                  <AudioButton text={question.audioText} slow />
                </div>
              </div>
            )}
            <SentenceBuilder
              question={{
                id: question.id,
                type: 'sentence-builder',
                prompt: question.prompt,
                meaning:
                  question.type === 'sentence-builder'
                    ? question.meaning
                    : question.meaningHint ?? 'Assemble what you hear',
                tiles: sbShuffledTiles,
                correctOrder: question.correctOrder,
                explanation: question.explanation,
                audioText: question.audioText,
              }}
              selectedIndices={selectedTileIndices}
              onChangeIndices={setSelectedTileIndices}
              disabled={submitted}
            />
          </>
        )}

        {question.type === 'error-correction' && (
          <>
            <div className="card" style={{ padding: 16 }}>
              <div style={{ fontSize: 12, fontWeight: 700, color: 'var(--muted)', marginBottom: 8 }}>
                1. TAP THE WRONG WORD
              </div>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
                {question.sentenceTokens.map((tok, tIdx) => {
                  const isPicked = errorTokenIdx === tIdx;
                  const isActualErr = submitted && tIdx === question.errorTokenIndex;
                  return (
                    <button
                      key={`${tok}-${tIdx}`}
                      type="button"
                      disabled={submitted}
                      onClick={() => setErrorTokenIdx(tIdx)}
                      className={`word-tile ${isPicked ? 'placed' : ''} ${
                        isActualErr ? 'correct-ring' : ''
                      }`}
                    >
                      <span className="devanagari" style={{ fontSize: 18, fontWeight: 700 }}>
                        {tok}
                      </span>
                    </button>
                  );
                })}
              </div>
              <div style={{ fontSize: 13, color: 'var(--muted)', marginTop: 10 }}>
                Target meaning: “{question.translation}”
              </div>
            </div>

            <div style={{ fontSize: 12, fontWeight: 700, color: 'var(--muted)' }}>
              2. CHOOSE THE FIX
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
              {question.options.map((opt) => {
                const isSelected = selectedOption === opt.id;
                const isAnswer = opt.id === question.correctOptionId;
                let cls = 'option-btn';
                if (submitted) {
                  if (isAnswer) cls += ' correct';
                  else if (isSelected) cls += ' wrong';
                } else if (isSelected) {
                  cls += ' selected';
                }
                return (
                  <button
                    key={opt.id}
                    type="button"
                    disabled={submitted}
                    onClick={() => setSelectedOption(opt.id)}
                    className={cls}
                  >
                    <div className="devanagari" style={{ fontSize: 17, fontWeight: 700 }}>
                      {opt.label}
                    </div>
                  </button>
                );
              })}
            </div>
          </>
        )}

        {question.type === 'type-answer' && (
          <div className="card" style={{ padding: 18, display: 'flex', flexDirection: 'column', gap: 12 }}>
            {(question.promptNative || question.audioText) && (
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 10 }}>
                {question.promptNative && (
                  <div className="devanagari" style={{ fontSize: 26, fontWeight: 700 }}>
                    {question.promptNative}
                  </div>
                )}
                {question.audioText && <AudioButton text={question.audioText} />}
              </div>
            )}
            <input
              type="text"
              value={typedText}
              disabled={submitted}
              onChange={(e) => setTypedText(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter' && canCheck && !submitted) handleCheck();
              }}
              placeholder={question.placeholder}
              className="type-answer-input"
              autoComplete="off"
              autoCorrect="off"
              autoCapitalize="none"
            />
            {submitted && !isCorrect && (
              <div style={{ fontSize: 13, fontWeight: 700, color: 'var(--success)' }}>
                Accepted: {question.displayAnswer}
              </div>
            )}
          </div>
        )}

        {submitted && (
          <div
            className="card"
            style={{
              background: isCorrect ? 'var(--success-soft)' : 'var(--danger-soft)',
              borderColor: isCorrect ? 'var(--success)' : 'var(--danger)',
              padding: 14,
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 8, marginBottom: 6 }}>
              <div
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: 6,
                  fontWeight: 800,
                  color: isCorrect ? 'var(--success)' : 'var(--danger)',
                }}
              >
                {isCorrect ? <CheckCircle2 size={18} /> : <XCircle size={18} />}
                <span>{isCorrect ? 'उत्तमम्! Correct!' : 'Not quite'}</span>
              </div>
              {'audioText' in question && question.audioText && (
                <AudioButton text={question.audioText} />
              )}
            </div>
            <div style={{ fontSize: 13, color: 'var(--ink)' }}>{question.explanation}</div>
          </div>
        )}
      </div>

      <div className="overlay-footer">
        {!submitted ? (
          <button type="button" disabled={!canCheck} onClick={handleCheck} className="btn btn-primary btn-full">
            Check Answer
          </button>
        ) : (
          <button
            type="button"
            onClick={handleNext}
            className={`btn btn-full ${isCorrect ? 'btn-primary' : 'btn-teal'}`}
          >
            {competitive && hearts <= 0
              ? 'Out of Hearts — See Results'
              : index + 1 < questions.length
              ? 'Continue'
              : 'See Results'}
          </button>
        )}
      </div>
    </div>
  );
};
