import { useState, type ReactNode } from 'react';
import { PLACES } from '../../content';
import { isGameOpen, isStarGame, OPENS_AT } from '../../engine/arcade';
import { MISSION_STARS, MISSIONS, missionOn } from '../../engine/mission';
import type { Outfit } from '../../engine/outfit';
import { dayKey, recordGame, type GameKey, type MissionId, type Progress } from '../../engine/progress';
import type { Profile } from '../../lib/profiles';
import { WorkshopRoom } from '../art/customers';
import { BakeryRoom } from '../art/journeys';
import { GameArt, type GameId } from '../art/GameArt';
import { Icon } from '../art/icons';
import { Scenery } from '../art/Scenery';
import { Tika } from '../Tika';
import { HubScreen, PlayScreen } from '../ui';
import { Bakery } from './Bakery';
import { Balloons } from './Balloons';
import { Duel } from './Duel';
import { Memory } from './Memory';
import { Railway } from './Railway';
import { SortDay } from './SortDay';
import { TimeSense } from './TimeSense';
import { Workshop } from './Workshop';

type Update = (progress: Progress) => Progress;

/** What every game gets from the playground. */
export interface GameProps {
  profile: Profile;
  outfit: Outfit;
  /** Reads aloud when the child has that switched on. */
  onSay: (text: string) => void;
  onResult: (key: GameKey, result: number) => void;
  /** Saves something and celebrates at once what it brought. */
  onEarn: (update: Update) => void;
  /** Saves something in the middle of a round; the celebration waits for the end of the round. */
  onPlay: (update: Update) => void;
  onRoundEnd: () => void;
  onExit: () => void;
}

/** Games that give stars come first. */
const GAMES: { id: GameId; title: string; note: string; hasStars?: boolean }[] = [
  { id: 'balloons', title: 'Lov na balone', note: 'Poči balon s pravo uro!', hasStars: true },
  { id: 'workshop', title: 'Urarska delavnica', note: 'Živalim popravi pokvarjene ure.', hasStars: true },
  { id: 'railway', title: 'Tikina železnica', note: 'Poišči odhod in odpelji vlak!', hasStars: true },
  { id: 'bakery', title: 'Tikina pekarna', note: 'Speci dobrote ravno prav dolgo.', hasStars: true },
  { id: 'memory', title: 'Spomin', note: 'Poišči uro in čas, ki spadata skupaj.', hasStars: true },
  { id: 'day', title: 'Razvrsti dan', note: 'Kaj je prej in kaj pozneje?', hasStars: true },
  { id: 'sense', title: 'Občutek za čas', note: 'Koliko časa je 10 sekund? Ugani brez ure!' },
  { id: 'duel', title: 'Dvoboj', note: 'Dva otroka, ena naprava. Kdo prej zbere 5 točk?' },
];

interface Props extends Pick<GameProps, 'profile' | 'onSay' | 'onEarn' | 'onPlay' | 'onRoundEnd'> {
  /** Other children on this device, who can join a duel. */
  rivals: Profile[];
  onMap: () => void;
}

const BACKDROPS: Partial<Record<GameId, ReactNode>> = {
  balloons: <Scenery theme="meadow" />,
  workshop: <WorkshopRoom />,
  railway: <Scenery theme="meadow" />,
  bakery: <BakeryRoom />,
};

const isOpen = (id: GameId, progress: Progress) => !isStarGame(id) || isGameOpen(id, progress);

/** Games that practise the clock. Stars come only for what is solved at the first try; no stage is unlocked here. */
export const Playground = ({ profile, rivals, onSay, onEarn, onPlay, onRoundEnd, onMap }: Props) => {
  const { progress } = profile;
  const [game, setGame] = useState<GameId | null>(null);

  if (game === 'duel') return <Duel profile={profile} rivals={rivals} onExit={() => setGame(null)} />;

  const chosen = GAMES.find(g => g.id === game);
  if (chosen) {
    const back = () => {
      onRoundEnd(); // celebrates what was won in a round that was left early
      setGame(null);
    };
    const props: GameProps = {
      profile, outfit: profile.outfit, onSay, onEarn, onPlay, onRoundEnd, onExit: back,
      onResult: (key, result) => onEarn(p => recordGame(p, key, result)),
    };
    return (
      <PlayScreen
        title={chosen.title}
        className={`play-${game}`}
        onBack={back}
        stars={chosen.hasStars ? progress.score : undefined}
        backdrop={BACKDROPS[chosen.id]}
      >
        {game === 'balloons' && <Balloons {...props} />}
        {game === 'workshop' && <Workshop {...props} />}
        {game === 'railway' && <Railway {...props} />}
        {game === 'bakery' && <Bakery {...props} />}
        {game === 'memory' && <Memory {...props} />}
        {game === 'sense' && <TimeSense {...props} />}
        {game === 'day' && <SortDay {...props} />}
      </PlayScreen>
    );
  }

  const open = (id: GameId) => {
    const { title, note } = GAMES.find(g => g.id === id)!;
    setGame(id);
    // Games with tasks read the first one themselves
    if (!isStarGame(id)) onSay(`${title}. ${note}`);
  };

  return (
    <>
      <Scenery theme="warm" />
      <HubScreen title="Igrišče" className="playground">
        <MissionCard profile={profile} onStart={id => (id === 'tasks' ? onMap() : open(id))} />
        <div className="game-cards">
          {GAMES.map(({ id, title, note, hasStars }) => {
            const isLocked = !isOpen(id, progress);
            return (
              <button type="button" key={id} className="game-card" disabled={isLocked} onClick={() => open(id)}>
                <GameArt game={id} />
                <strong>{title}</strong>
                <span>{isLocked && isStarGame(id) ? `Odpre se, ko prideš do kraja ${PLACES[OPENS_AT[id]].name}.` : note}</span>
                {isLocked ? <Icon name="lock" className="card-mark" /> : hasStars && <Icon name="star" className="card-mark" />}
              </button>
            );
          })}
        </div>
      </HubScreen>
    </>
  );
};

/** Tika's task of the day, with extra stars. */
const MissionCard = ({ profile, onStart }: { profile: Profile; onStart: (id: MissionId) => void }) => {
  const { id, count, done } = missionOn(profile.progress, dayKey(new Date()));
  const { text, goal } = MISSIONS[id];
  return (
    <section className={`mission ${done ? 'done' : ''}`} aria-label="Tikina naloga dneva">
      <Tika outfit={profile.outfit} mood={done ? 'happy' : 'idle'} />
      <div className="mission-text">
        <h2>Tikina naloga dneva <span className="mission-prize">+{MISSION_STARS} <Icon name="star" /></span></h2>
        <p>{done ? 'Opravljena! Jutri te čaka nova.' : text}</p>
        {!done && goal > 1 && (
          <div className="mission-count">
            <span className="track" aria-hidden="true"><span style={{ width: `${(count / goal) * 100}%` }} /></span>
            {count} / {goal}
          </div>
        )}
      </div>
      {done ? <Icon name="check" className="mission-check" /> : <button type="button" className="mission-go" onClick={() => onStart(id)}>Začni</button>}
    </section>
  );
};
