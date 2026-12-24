import { useEffect, useRef, useState } from 'react';
import { PLACES, starsText } from '../../content';
import { memoryStars } from '../../engine/arcade';
import { audio } from '../../engine/audioEngine';
import { formatTime, isUnlocked, SPOKEN_PHASE } from '../../engine/gameEngine';
import { advanceMission } from '../../engine/mission';
import { createDeck, PAIRS, type MemoryCard, type MemoryKind } from '../../engine/playground';
import { dayKey, isGameRecord, recordGame } from '../../engine/progress';
import { spokenTime } from '../../engine/slovenianTime';
import { Clock } from '../Clock';
import { TikaSays } from '../GuidePanel';
import { Tika } from '../Tika';
import { BigButton } from '../ui';
import type { GameProps } from './Playground';

/** Long enough to look at both cards; the next tap closes them sooner. */
const SHOW_MS = 3000;

interface Table {
  kind: MemoryKind;
  deck: MemoryCard[];
  /** Places of the cards turned right now, at most two. */
  open: number[];
  found: number[];
  moves: number;
  isRecord: boolean;
}

export const Memory = ({ profile, outfit, onSay, onEarn }: GameProps) => {
  const { maxUnlockedPhase, games } = profile.progress;
  const [table, setTable] = useState<Table | null>(null);
  const timer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  useEffect(() => () => clearTimeout(timer.current), []);

  const deal = (kind: MemoryKind) => {
    clearTimeout(timer.current);
    setTable({ kind, deck: createDeck(kind, maxUnlockedPhase), open: [], found: [], moves: 0, isRecord: false });
  };

  if (!table) {
    const wordsOpen = isUnlocked(SPOKEN_PHASE, maxUnlockedPhase);
    const best = (kind: MemoryKind) => games[`memory-${kind}`] !== undefined && <span>🏅 Najmanj potez: {games[`memory-${kind}`]}</span>;
    return (
      <>
        <TikaSays outfit={outfit} text="Obrni dve karti. Če ura in zapis kažeta isti čas, je par tvoj!" />
        <div className="play-menu">
          <button type="button" className="play-card" onClick={() => deal('digits')}>
            <span className="play-card-emoji" aria-hidden="true">🔢</span>
            <strong>Ure in številke</strong>
            {best('digits')}
          </button>
          <button type="button" className="play-card" onClick={() => deal('words')} disabled={!wordsOpen}>
            <span className="play-card-emoji" aria-hidden="true">{wordsOpen ? '💬' : '🔒'}</span>
            <strong>Ure in besede</strong>
            {wordsOpen ? best('words') : <span>Odpre se, ko prideš do kraja {PLACES[SPOKEN_PHASE].name}.</span>}
          </button>
        </div>
      </>
    );
  }

  const { kind, deck, open, found, moves } = table;
  const inWords = kind === 'words';
  const isDone = found.length === PAIRS;

  const turn = (place: number) => {
    const card = deck[place];
    if (found.includes(card.pair) || (open.length === 1 && open[0] === place)) return;
    clearTimeout(timer.current);
    if (card.label) onSay(card.label);

    if (open.length !== 1) {
      setTable({ ...table, open: [place] });
      return;
    }
    const next = { ...table, open: [open[0], place], moves: moves + 1 };
    if (deck[open[0]].pair === card.pair) {
      next.found = [...found, card.pair];
      next.open = [];
      if (next.found.length === PAIRS) {
        next.isRecord = isGameRecord(profile.progress, `memory-${kind}`, next.moves);
        const stars = memoryStars(next.moves);
        onEarn(p => {
          const saved = recordGame(p, `memory-${kind}`, next.moves);
          return advanceMission({ ...saved, score: saved.score + stars }, 'memory', dayKey(new Date()));
        });
        audio.playLevelUp();
      } else audio.playStep();
    } else {
      timer.current = setTimeout(() => setTable(t => t && { ...t, open: [] }), SHOW_MS);
    }
    setTable(next);
  };

  /** After a wrong pair the child learns what the clock really showed. */
  const message = () => {
    if (isDone) return table.isRecord ? `Vsi pari so tvoji, in to je nov rekord! Poteze: ${moves}. Dobiš ${starsText(memoryStars(moves))}.` : `Bravo, vsi pari so tvoji! Poteze: ${moves}. Dobiš ${starsText(memoryStars(moves))}.`;
    if (open.length < 2) return moves === 0 ? 'Obrni prvi dve karti!' : `Najdeni pari: ${found.length} od ${PAIRS}. Poteze: ${moves}.`;
    const clock = open.map(i => deck[i]).filter(c => !c.label);
    if (clock.length !== 1) return clock.length === 2 ? 'To sta dve uri. Par sta ena ura in en zapis.' : 'To sta dva zapisa. Par sta ena ura in en zapis.';
    return `Ta ura kaže ${inWords ? `»${spokenTime(clock[0].time)}«` : formatTime(clock[0].time)}.`;
  };

  return (
    <>
      <TikaSays outfit={outfit} text={message()} happy={isDone} />
      {isDone && (
        <div className="button-row">
          <BigButton onClick={() => setTable(null)}>Izbira</BigButton>
          <BigButton variant="success" onClick={() => deal(kind)}>Še enkrat</BigButton>
        </div>
      )}
      <div className={`memory-grid ${inWords ? 'memory-words' : ''}`}>
        {deck.map((card, i) => {
          const isFound = found.includes(card.pair);
          const isOpen = isFound || open.includes(i);
          const text = card.label || `ura, ki kaže ${formatTime(card.time)}`;
          return (
            <button
              type="button"
              key={i}
              className={`memory-card ${isOpen ? 'open' : ''} ${isFound ? 'found' : ''}`}
              aria-label={isOpen ? text : `Karta ${i + 1}`}
              onClick={() => turn(i)}
            >
              {!isOpen ? <span className="memory-back"><Tika /></span>
                : card.label ? <span className="memory-label">{card.label}</span>
                : <Clock time={card.time} />}
            </button>
          );
        })}
      </div>
    </>
  );
};
