import type { ReactNode } from 'react';
import { daysCounted } from '../content';
import { isHomeOpen } from '../engine/home';
import { nextGear } from '../engine/outfit';
import { currentStreak, dayKey } from '../engine/progress';
import type { Profile } from '../lib/profiles';
import { Icon, type IconName } from './art/icons';
import { Tika, TikaScene } from './Tika';

/** The places the child can always go to. */
export type HubTab = 'map' | 'playground' | 'home' | 'day' | 'wardrobe' | 'rewards';

const TABS: { id: HubTab; name: string }[] = [
  { id: 'map', name: 'Zemljevid' },
  { id: 'playground', name: 'Igrišče' },
  { id: 'home', name: 'Hišica' },
  { id: 'day', name: 'Moj dan' },
  { id: 'wardrobe', name: 'Omara' },
  { id: 'rewards', name: 'Nagrade' },
];

interface Props {
  profile: Profile;
  tab: HubTab;
  /** Things in the wardrobe the child has not seen yet. */
  newGear: number;
  /** Tika's task of the day is still waiting. */
  hasMission: boolean;
  onGo: (tab: HubTab) => void;
  onSwitchPlayer: () => void;
  /** Sound buttons, and the countdown while it runs. */
  tools: ReactNode;
  children: ReactNode;
}

/** Everything outside the tasks: navigation at the side (or below on narrow screens) and one of the places. */
export const Hub = ({ profile, tab, newGear, hasMission, onGo, onSwitchPlayer, tools, children }: Props) => {
  const { progress } = profile;
  const streak = currentStreak(progress.days, dayKey(new Date()));
  const goal = nextGear(progress);

  return (
    <div className={`hub hub-${tab}`}>
      <nav className="hub-nav" aria-label="Glavni meni">
        {TABS.map(({ id, name }) => (
          <button
            type="button"
            key={id}
            className={id === tab ? 'selected' : ''}
            aria-current={id === tab ? 'page' : undefined}
            onClick={() => onGo(id)}
          >
            <Icon name={id satisfies IconName} />
            <span>{name}</span>
            {id === 'playground' && hasMission && <span className="new-mission" role="img" aria-label="Naloga dneva te čaka"><Icon name="star" /></span>}
            {id === 'home' && !isHomeOpen(progress) && <span className="tab-lock" role="img" aria-label="Še zaklenjena"><Icon name="lock" /></span>}
            {id === 'wardrobe' && newGear > 0 && <span className="new-count" role="img" aria-label={`Novo: ${newGear}`}>{newGear}</span>}
          </button>
        ))}
      </nav>

      <header className="hub-header">
        <button type="button" className="player-chip" onClick={onSwitchPlayer} title="Zamenjaj igralca" aria-label={`${profile.name}. Zamenjaj igralca`}>
          <span className="player-avatar" aria-hidden="true">{profile.avatar}</span>
          <span className="badge-text">{profile.name}</span>
          <Icon name="swap" />
        </button>
        <span className="stat" title="Zvezdice"><Icon name="star" />{progress.score}</span>
        {streak > 0 && <span className="stat stat-streak" title="Dnevi zapored"><Icon name="flame" />{daysCounted(streak)}</span>}
        {goal && tab !== 'wardrobe' && (
          <button type="button" className="goal" onClick={() => onGo('wardrobe')}>
            {goal.gear.slot === 'scene' ? <TikaScene outfit={{ scene: goal.gear.id }} /> : <Tika outfit={{ [goal.gear.slot]: goal.gear.id }} />}
            <span className="goal-text">
              <span>Še <strong>{goal.left}</strong> <Icon name="star" /> do: {goal.gear.name}</span>
              <span className="track" aria-hidden="true"><span style={{ width: `${goal.share * 100}%` }} /></span>
            </span>
          </button>
        )}
        <div className="tools">{tools}</div>
      </header>

      <main className="hub-main">{children}</main>
    </div>
  );
};
