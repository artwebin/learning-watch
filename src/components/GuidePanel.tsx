import type { ReactNode } from 'react';
import type { Step } from '../engine/coach';
import type { Outfit } from '../engine/outfit';
import { Tika } from './Tika';
import { BigButton } from './ui';

/** Tika saying something. */
export const TikaSays = ({ text, outfit, happy, children }: {
  text: string; outfit: Outfit; happy?: boolean; children?: ReactNode;
}) => (
  <div className="tika-says">
    <Tika outfit={outfit} mood={happy ? 'happy' : 'idle'} />
    <div className="bubble" role="status">
      <p>{text}</p>
      {children}
    </div>
  </div>
);

interface Props {
  step: Step;
  text: string;
  outfit: Outfit;
  index: number;
  total: number;
  misses: number;
  /** Shows which answer is right. */
  revealed: boolean;
  exitLabel: string;
  onAnswer: (value?: string) => void;
  onExit: () => void;
}

/** One step of a help or a lesson. Hands and numbers are answered on the clock itself. */
export const GuidePanel = ({ step, text, outfit, index, total, misses, revealed, exitLabel, onAnswer, onExit }: Props) => {
  const { action } = step;
  return (
    <section className="guide" aria-label="Pomoč korak za korakom">
      {/* A new key restarts the shake after each wrong try */}
      <div key={`${index}-${misses}`} className={misses > 0 ? 'guide-miss' : 'guide-step'}>
        <TikaSays text={text} outfit={outfit} happy={misses === 0 && index > 0} />
      </div>
      {action.type === 'choose' && (
        <div className="guide-options">
          {action.options.map(option => (
            <button
              type="button"
              key={option}
              className={`option-btn ${revealed && option === action.answer ? 'revealed' : ''}`}
              onClick={() => onAnswer(option)}
            >
              {option}
            </button>
          ))}
        </div>
      )}
      {action.type === 'look' && <BigButton onClick={() => onAnswer()}>Naprej</BigButton>}
      <div className="guide-footer">
        <span className="guide-dots" role="img" aria-label={`Korak ${index + 1} od ${total}`}>
          {Array.from({ length: total }, (_, i) => <span key={i} className={i <= index ? 'on' : ''} />)}
        </span>
        <button type="button" className="text-btn" onClick={onExit}>{exitLabel}</button>
      </div>
    </section>
  );
};
