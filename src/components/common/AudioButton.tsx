import React, { useState } from 'react';
import { Volume2, Snail } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { isSpeechSupported, speakText } from '../../utils/speech';

interface AudioButtonProps {
  text: string;
  slow?: boolean;
  label?: string;
}

export const AudioButton: React.FC<AudioButtonProps> = ({
  text,
  slow = false,
  label,
}) => {
  const { activeLanguage, settings } = useApp();
  const [speaking, setSpeaking] = useState(false);
  const supported = isSpeechSupported();

  const handlePlay = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (!supported) return;

    speakText(text, activeLanguage.ttsLangs, {
      slow: slow || settings.slowAudio,
      onStart: () => setSpeaking(true),
      onEnd: () => setSpeaking(false),
      onError: () => setSpeaking(false),
    });
  };

  return (
    <button
      type="button"
      onClick={handlePlay}
      disabled={!supported}
      className={`audio-btn ${slow ? 'slow' : ''} ${speaking ? 'speaking' : ''}`}
      title={
        supported
          ? slow
            ? 'Listen slowly'
            : 'Listen to pronunciation'
          : 'Audio pronunciation is not supported in this browser'
      }
      aria-label={label ?? (slow ? 'Listen slowly' : 'Listen')}
    >
      {slow ? <Snail size={16} /> : <Volume2 size={16} />}
      {label && <span>{label}</span>}
    </button>
  );
};
