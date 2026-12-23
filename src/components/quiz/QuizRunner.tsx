import React, { useMemo, useState } from 'react';
import { CheckCircle2, X, XCircle } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import type { QuizQuestion } from '../../types/curriculum';
import { checkQuizAnswer, shuffleArray } from '../../utils/quiz';
import { AudioButton } from '../common/AudioButton';
import { ProgressBar } from '../common/ProgressBar';
import { SentenceBuilder } from './SentenceBuilder';

interface QuizRunnerProps {
  title: string;
  questions: QuizQuestion[];
  onClose: () => void;
  onComplete: (score: number, total: number, missed: QuizQuestion[]) => void;
}

export const QuizRunner: React.FC<QuizRunnerProps> = ({
  title,
  questions,
  onClose,
  onComplete,
}) => {
  const { settings } = useApp();
  const [index, setIndex] = useState(0);
  const [selectedOption, setSelectedOption] = useState<string | null>(null);
  const [selectedTileIndices, setSelectedTileIndices] = useState<number[]>([]);
  const [submitted, setSubmitted] = useState(false);
  const [isCorrect, setIsCorrect] = useState(false);
  const [score, setScore] = useState(0);
  const [missed, setMissed] = useState<QuizQuestion[]>([]);

  const question = questions[index];

  // Keep a stable shuffled tile order per sentence-builder question so we can map indices -> native strings
  const sbShuffledTiles = useMemo(() => {
    if (!question || question.type !== 'sentence-builder') return [];
    return shuffleArray(question.tiles);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [question?.id]);

  if (!question) return null;

  const canCheck =
    question.type === 'sentence-builder'
      ? selectedTileIndices.length > 0
      : selectedOption !== null;

  const handleCheck = () => {
    if (!canCheck || submitted) return;

    let answer: string | string[];
    if (question.type === 'sentence-builder') {
      answer = selectedTileIndices
        .map((i) => sbShuffledTiles[i]?.native ?? '')
        .filter(Boolean);
    } else {
      answer = selectedOption ?? '';
    }

    const correct = checkQuizAnswer(question, answer);
    setIsCorrect(correct);
    setSubmitted(true);
    if (correct) {
      setScore((s) => s + 1);
    } else {
      setMissed((m) => [...m, question]);
    }
  };

  const handleNext = () => {
    if (index + 1 < questions.length) {
      setIndex((i) => i + 1);
      setSelectedOption(null);
      setSelectedTileIndices([]);
      setSubmitted(false);
      setIsCorrect(false);
    } else {
      onComplete(score, questions.length, missed);
    }
  };

  return (
    <div className="overlay-screen">
      <div className="overlay-header">
        <button
          type="button"
          onClick={onClose}
          style={{ padding: 6 }}
          aria-label="Close quiz"
        >
          <X size={22} />
        </button>
        <div style={{ flex: 1 }}>
          <ProgressBar value={index + 1} max={questions.length} height={8} />
        </div>
        <span style={{ fontSize: 12, fontWeight: 700, color: 'var(--muted)' }}>
          {index + 1}/{questions.length}
        </span>
      </div>

      <div className="overlay-body">
        <div style={{ fontSize: 12, fontWeight: 700, color: 'var(--muted)' }}>
          {title}
        </div>

        <h2 style={{ margin: 0, fontSize: 19, fontWeight: 800 }}>
          {question.prompt}
        </h2>

        {question.type === 'multiple-choice' && (
          <>
            {(question.promptNative || question.audioText) && (
              <div
                className="card"
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  gap: 12,
                }}
              >
                <div>
                  {question.promptNative && (
                    <div className="devanagari" style={{ fontSize: 28, fontWeight: 700 }}>
                      {question.promptNative}
                    </div>
                  )}
                  {settings.showTransliteration && question.promptTransliteration && (
                    <div style={{ fontSize: 14, color: 'var(--primary-dark)' }}>
                      {question.promptTransliteration}
                    </div>
                  )}
                </div>
                {question.audioText && <AudioButton text={question.audioText} />}
              </div>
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
                      {settings.showTransliteration && opt.sublabel && (
                        <div style={{ fontSize: 12, color: 'var(--muted)' }}>
                          {opt.sublabel}
                        </div>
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
              {settings.showTransliteration && question.transliterationHint && (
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
                      {settings.showTransliteration && opt.sublabel && (
                        <div style={{ fontSize: 12, color: 'var(--muted)' }}>
                          {opt.sublabel}
                        </div>
                      )}
                    </div>
                  </button>
                );
              })}
            </div>
          </>
        )}

        {question.type === 'sentence-builder' && (
          <SentenceBuilder
            question={{ ...question, tiles: sbShuffledTiles }}
            selectedIndices={selectedTileIndices}
            onChangeIndices={setSelectedTileIndices}
            disabled={submitted}
          />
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
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                gap: 8,
                marginBottom: 6,
              }}
            >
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
              {question.type === 'sentence-builder' && (
                <AudioButton text={question.audioText} />
              )}
            </div>
            <div style={{ fontSize: 13, color: 'var(--ink)' }}>
              {question.explanation}
            </div>
          </div>
        )}
      </div>

      <div className="overlay-footer">
        {!submitted ? (
          <button
            type="button"
            disabled={!canCheck}
            onClick={handleCheck}
            className="btn btn-primary btn-full"
          >
            Check Answer
          </button>
        ) : (
          <button
            type="button"
            onClick={handleNext}
            className={`btn btn-full ${isCorrect ? 'btn-primary' : 'btn-teal'}`}
          >
            {index + 1 < questions.length ? 'Continue' : 'See Results'}
          </button>
        )}
      </div>
    </div>
  );
};
