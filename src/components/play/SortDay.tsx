import { useState } from 'react';
import { audio } from '../../engine/audioEngine';
import { formatTime } from '../../engine/gameEngine';
import { advanceMission } from '../../engine/mission';
import { createDay, earlierCard, type DayCard } from '../../engine/playground';
import { dayKey } from '../../engine/progress';
import { TikaSays } from '../GuidePanel';
import { BigButton } from '../ui';
import type { GameProps } from './Playground';

const QUESTION = 'Kaj je v tvojem dnevu najprej? Tapni!';

export const SortDay = ({ profile, outfit, onSay, onEarn }: GameProps) => {
  const [left, setLeft] = useState<DayCard[]>(() => createDay(profile.routine));
  const [placed, setPlaced] = useState<DayCard[]>([]);
  const [mistakes, setMistakes] = useState(0);
  const [text, setText] = useState(QUESTION);
  const isDone = left.length === 0;

  const say = (message: string) => {
    setText(message);
    onSay(message);
  };

  const choose = (card: DayCard) => {
    const earlier = earlierCard(left, card);
    if (earlier) {
      audio.playFail();
      setMistakes(mistakes + 1);
      say(`${card.label} je ob ${formatTime(card.time)}, ${earlier.label.toLowerCase()} pa ob ${formatTime(earlier.time)}. Kaj je prej?`);
      return;
    }
    const rest = left.filter(c => c !== card);
    setLeft(rest);
    setPlaced([...placed, card]);
    if (rest.length > 0) {
      audio.playStep();
      say('Tako je! Kaj pa potem?');
    } else {
      audio.playLevelUp();
      if (mistakes === 0) onEarn(p => advanceMission({ ...p, score: p.score + 1 }, 'day', dayKey(new Date())));
      say(mistakes === 0 ? 'Cel dan brez napake. Odlično! Dobiš 1 zvezdico.' : 'Bravo, tvoj dan je urejen!');
    }
  };

  const restart = () => {
    setLeft(createDay(profile.routine));
    setPlaced([]);
    setMistakes(0);
    say(QUESTION);
  };

  return (
    <>
      <div key={mistakes} className={mistakes > 0 && !isDone ? 'guide-miss' : ''}>
        <TikaSays outfit={outfit} text={text} happy={isDone} />
      </div>
      <ol className="day-line" aria-label="Urejen dan">
        {placed.map(card => (
          <li key={card.id}>
            <span className="day-emoji" aria-hidden="true">{card.emoji}</span>
            <span>{card.label}</span>
            <strong>{formatTime(card.time)}</strong>
          </li>
        ))}
        {left.map((card, i) => <li key={card.id} className="day-empty" aria-hidden="true">{placed.length + i + 1}</li>)}
      </ol>
      <div className="day-choices">
        {left.map(card => (
          <button type="button" key={card.id} className="play-card" onClick={() => choose(card)}>
            <span className="play-card-emoji" aria-hidden="true">{card.emoji}</span>
            <strong>{card.label}</strong>
          </button>
        ))}
      </div>
      {isDone && <BigButton variant="success" onClick={restart}>Še enkrat</BigButton>}
    </>
  );
};
