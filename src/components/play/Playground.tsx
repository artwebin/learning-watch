import { useState, type ReactNode } from 'react';
import type { Outfit } from '../../engine/outfit';
import type { GameKey } from '../../engine/progress';
import type { Profile } from '../../lib/profiles';
import { Duel } from './Duel';
import { Memory } from './Memory';
import { SortDay } from './SortDay';
import { TimeSense } from './TimeSense';

/** What every game gets from the playground. */
export interface GameProps {
  profile: Profile;
  outfit: Outfit;
  /** Reads aloud when the child has that switched on. */
  onSay: (text: string) => void;
  onResult: (key: GameKey, result: number) => void;
}

type GameId = 'memory' | 'sense' | 'day' | 'duel';

const GAMES: { id: GameId; emoji: string; title: string; note: string }[] = [
  { id: 'memory', emoji: '🃏', title: 'Spomin', note: 'Poišči uro in čas, ki spadata skupaj.' },
  { id: 'sense', emoji: '⏱️', title: 'Občutek za čas', note: 'Koliko časa je 10 sekund? Ugani brez ure!' },
  { id: 'day', emoji: '🌞', title: 'Razvrsti dan', note: 'Kaj je prej in kaj pozneje?' },
  { id: 'duel', emoji: '🤺', title: 'Dvoboj', note: 'Dva otroka, ena naprava. Kdo prej zbere 5 točk?' },
];

interface Props extends Omit<GameProps, 'outfit'> {
  /** Other children on this device, who can join a duel. */
  rivals: Profile[];
  onClose: () => void;
}

/** Games for fun: nothing here gives stars or unlocks a stage. */
export const Playground = ({ profile, rivals, onSay, onResult, onClose }: Props) => {
  const [game, setGame] = useState<GameId | null>(null);
  const props: GameProps = { profile, outfit: profile.outfit, onSay, onResult };
  const back = () => setGame(null);

  if (game === 'duel') return <Duel profile={profile} rivals={rivals} onExit={back} />;

  const chosen = GAMES.find(g => g.id === game);
  return (
    <PlayScreen title={chosen ? `${chosen.emoji} ${chosen.title}` : '🎡 Igrišče'} onBack={chosen ? back : onClose}>
      {game === 'memory' && <Memory {...props} />}
      {game === 'sense' && <TimeSense {...props} />}
      {game === 'day' && <SortDay {...props} />}
      {!chosen && (
        <div className="play-menu">
          {GAMES.map(({ id, emoji, title, note }) => (
            <button type="button" key={id} className="play-card" onClick={() => { setGame(id); onSay(`${title}. ${note}`); }}>
              <span className="play-card-emoji" aria-hidden="true">{emoji}</span>
              <strong>{title}</strong>
              <span>{note}</span>
            </button>
          ))}
        </div>
      )}
    </PlayScreen>
  );
};

export const PlayScreen = ({ title, onBack, children }: { title: string; onBack: () => void; children: ReactNode }) => (
  <div className="play-screen" role="dialog" aria-modal="true" aria-label={title}>
    <header className="play-header">
      <button type="button" className="play-back" onClick={onBack}>← Nazaj</button>
      <h1>{title}</h1>
    </header>
    <div className="play-body">{children}</div>
  </div>
);
