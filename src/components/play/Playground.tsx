import { useState } from 'react';
import type { Outfit } from '../../engine/outfit';
import type { GameKey } from '../../engine/progress';
import type { Profile } from '../../lib/profiles';
import { GameArt, type GameId } from '../art/GameArt';
import { Scenery } from '../art/Scenery';
import { TikaSays } from '../GuidePanel';
import { HubScreen, PlayScreen } from '../ui';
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

const GAMES: { id: GameId; emoji: string; title: string; note: string }[] = [
  { id: 'memory', emoji: '🃏', title: 'Spomin', note: 'Poišči uro in čas, ki spadata skupaj.' },
  { id: 'sense', emoji: '⏱️', title: 'Občutek za čas', note: 'Koliko časa je 10 sekund? Ugani brez ure!' },
  { id: 'day', emoji: '🌞', title: 'Razvrsti dan', note: 'Kaj je prej in kaj pozneje?' },
  { id: 'duel', emoji: '🤺', title: 'Dvoboj', note: 'Dva otroka, ena naprava. Kdo prej zbere 5 točk?' },
];

interface Props extends Omit<GameProps, 'outfit'> {
  /** Other children on this device, who can join a duel. */
  rivals: Profile[];
}

/** Games for fun: nothing here gives stars or unlocks a stage. */
export const Playground = ({ profile, rivals, onSay, onResult }: Props) => {
  const [game, setGame] = useState<GameId | null>(null);
  const props: GameProps = { profile, outfit: profile.outfit, onSay, onResult };
  const back = () => setGame(null);

  if (game === 'duel') return <Duel profile={profile} rivals={rivals} onExit={back} />;

  const chosen = GAMES.find(g => g.id === game);
  if (chosen) {
    return (
      <PlayScreen title={`${chosen.emoji} ${chosen.title}`} onBack={back}>
        {game === 'memory' && <Memory {...props} />}
        {game === 'sense' && <TimeSense {...props} />}
        {game === 'day' && <SortDay {...props} />}
      </PlayScreen>
    );
  }

  return (
    <>
      <Scenery theme="warm" />
      <HubScreen title="Igrišče" className="playground">
        <TikaSays outfit={profile.outfit} text="Izberi igro in se zabavaj!" happy />
        <div className="game-cards">
          {GAMES.map(({ id, title, note }) => (
            <button type="button" key={id} className="game-card" onClick={() => { setGame(id); onSay(`${title}. ${note}`); }}>
              <GameArt game={id} />
              <strong>{title}</strong>
              <span>{note}</span>
            </button>
          ))}
        </div>
      </HubScreen>
    </>
  );
};
