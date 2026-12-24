import { useEffect, useRef, useState } from 'react';
import { audio } from '../../engine/audioEngine';
import { sameFace } from '../../engine/clockMath';
import { stageNumber, type Option } from '../../engine/gameEngine';
import { createDuelTask, DUEL_GOAL, type DuelLevel } from '../../engine/playground';
import type { Profile } from '../../lib/profiles';
import { Clock } from '../Clock';
import { BigButton } from '../ui';
import { PlayScreen } from './Playground';

interface Player {
  name: string;
  avatar: string;
  level: DuelLevel;
}

const LEVELS: { level: DuelLevel; name: string; note: string }[] = [
  { level: 1, name: 'Lahko', note: 'polne in polovične ure' },
  { level: 2, name: 'Srednje', note: 'minute po 5' },
  { level: 3, name: 'Težko', note: 'popoldanske ure in besede' },
];

/** After a mistake the right answer stays visible, and that child loses some time. */
const RIGHT_MS = 500;
const WRONG_MS = 2500;

const levelFor = ({ progress }: Profile): DuelLevel => {
  const stage = stageNumber(progress.maxUnlockedPhase);
  return stage <= 3 ? 1 : stage <= 7 ? 2 : 3;
};

const asPlayer = (profile: Profile): Player => ({ name: profile.name, avatar: profile.avatar, level: levelFor(profile) });

export const Duel = ({ profile, rivals, onExit }: { profile: Profile; rivals: Profile[]; onExit: () => void }) => {
  const guest: Player = { name: 'Gost', avatar: profile.avatar === '🦖' ? '🐢' : '🦖', level: levelFor(profile) };
  const [players, setPlayers] = useState<[Player, Player]>([asPlayer(profile), rivals[0] ? asPlayer(rivals[0]) : guest]);
  const [step, setStep] = useState<'setup' | 'countdown' | 'playing'>('setup');
  const [count, setCount] = useState(3);
  const [scores, setScores] = useState<[number, number]>([0, 0]);
  const winner = scores.findIndex(s => s >= DUEL_GOAL);

  useEffect(() => {
    if (step !== 'countdown') return;
    const timer = setTimeout(() => {
      if (count > 1) setCount(count - 1);
      else setStep('playing');
    }, 900);
    return () => clearTimeout(timer);
  }, [step, count]);

  const start = () => {
    setScores([0, 0]);
    setCount(3);
    setStep('countdown');
  };

  const addPoint = (side: number) => {
    if (winner >= 0) return;
    if (scores[side] + 1 >= DUEL_GOAL) audio.playLevelUp();
    else audio.playStep();
    // Both may answer before the next render; only the first one can reach the goal
    setScores(s => (s.some(n => n >= DUEL_GOAL) ? s : s.map((n, i) => (i === side ? n + 1 : n)) as [number, number]));
  };

  if (step === 'setup') {
    const setLevel = (side: number, level: DuelLevel) =>
      setPlayers(players.map((p, i) => (i === side ? { ...p, level } : p)) as [Player, Player]);
    return (
      <PlayScreen title="🤺 Dvoboj" onBack={onExit}>
        <p className="play-note">Vsak ima svojo polovico zaslona in svoje naloge. Kdor prvi zbere {DUEL_GOAL} točk, zmaga!</p>
        {rivals.length > 0 && (
          <div className="play-tabs" role="group" aria-label="Nasprotnik">
            {[...rivals.map(asPlayer), guest].map(rival => (
              <button
                type="button"
                key={rival.name}
                className={rival.name === players[1].name ? 'selected' : ''}
                aria-pressed={rival.name === players[1].name}
                onClick={() => setPlayers([players[0], rival])}
              >
                {rival.avatar} {rival.name}
              </button>
            ))}
          </div>
        )}
        <div className="duel-setup">
          {players.map((player, side) => (
            <section key={side} aria-label={player.name}>
              <h2>{player.avatar} {player.name}</h2>
              {LEVELS.map(({ level, name, note }) => (
                <button
                  type="button"
                  key={level}
                  className={`duel-level ${player.level === level ? 'selected' : ''}`}
                  aria-pressed={player.level === level}
                  onClick={() => setLevel(side, level)}
                >
                  <strong>{name}</strong>
                  <span>{note}</span>
                </button>
              ))}
            </section>
          ))}
        </div>
        <BigButton variant="success" onClick={start}>Začnita!</BigButton>
      </PlayScreen>
    );
  }

  return (
    <div className="duel" role="dialog" aria-modal="true" aria-label="Dvoboj">
      {players.map((player, side) => (
        <DuelSide
          key={side}
          player={player}
          score={scores[side]}
          count={step === 'countdown' ? count : null}
          outcome={winner < 0 ? null : winner === side ? 'won' : 'lost'}
          onPoint={() => addPoint(side)}
        />
      ))}
      <div className="duel-middle">
        {winner >= 0 && <button type="button" className="duel-again" onClick={start}>🔁 Še enkrat</button>}
        <button type="button" className="panel-close" onClick={() => setStep('setup')} aria-label="Končaj dvoboj">✖️</button>
      </div>
    </div>
  );
};

interface SideProps {
  player: Player;
  score: number;
  count: number | null;
  outcome: 'won' | 'lost' | null;
  onPoint: () => void;
}

const DuelSide = ({ player, score, count, outcome, onPoint }: SideProps) => {
  const [task, setTask] = useState(() => createDuelTask(player.level));
  const [picked, setPicked] = useState<Option | null>(null);
  const timer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  useEffect(() => () => clearTimeout(timer.current), []);
  const isRight = (option: Option) => sameFace(option.time, task.time);

  const choose = (option: Option) => {
    if (picked || outcome) return;
    setPicked(option);
    if (isRight(option)) onPoint();
    else audio.playFail();
    timer.current = setTimeout(() => {
      setPicked(null);
      setTask(createDuelTask(player.level, task));
    }, isRight(option) ? RIGHT_MS : WRONG_MS);
  };

  return (
    <section className={`duel-side ${outcome ?? ''}`} aria-label={player.name}>
      <header>
        <strong>{player.avatar} {player.name}</strong>
        <span className="duel-score" role="img" aria-label={`Točke: ${score}`}>
          {Array.from({ length: DUEL_GOAL }, (_, i) => <span key={i} className={i < score ? 'on' : ''}>⭐</span>)}
        </span>
      </header>
      {count !== null ? <div className="duel-message">{count}</div>
        : outcome ? <div className="duel-message">{outcome === 'won' ? '🏆 Zmaga!' : '👏 Dobra igra!'}</div>
        : (
          <div className="duel-task">
            <div className="duel-clock"><Clock time={task.time} /></div>
            <div className="duel-options">
              {task.options.map(option => (
                <button
                  type="button"
                  key={option.label}
                  className={`option-btn ${picked && isRight(option) ? 'right' : picked === option ? 'wrong' : ''}`}
                  // Two fingers at once: only the first one makes a click, but both make a pointer event
                  onPointerDown={() => choose(option)}
                  onClick={e => { if (e.detail === 0) choose(option); }}
                >
                  {option.label}
                </button>
              ))}
            </div>
          </div>
        )}
    </section>
  );
};
