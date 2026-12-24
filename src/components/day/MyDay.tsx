import { useState } from 'react';
import type { Progress } from '../../engine/progress';
import type { CountdownControl } from '../../hooks/useCountdown';
import { useNow } from '../../hooks/useNow';
import type { Profile } from '../../lib/profiles';
import { Scenery, type ThemeName } from '../art/Scenery';
import { HubScreen } from '../ui';
import { CalendarTab } from './CalendarTab';
import { ChoresTab } from './ChoresTab';
import { CountdownTab } from './CountdownTab';
import { NowTab } from './NowTab';

/** What every tab gets. */
export interface DayProps {
  profile: Profile;
  onSay: (text: string) => void;
  /** Changes the progress and celebrates what was won with it. */
  onEarn: (update: (progress: Progress) => Progress) => void;
}

export type DayTab = 'now' | 'countdown' | 'chores' | 'calendar';

const TABS: { id: DayTab; emoji: string; name: string }[] = [
  { id: 'now', emoji: '🕒', name: 'Zdaj' },
  { id: 'countdown', emoji: '⏳', name: 'Odštevalnik' },
  { id: 'chores', emoji: '✅', name: 'Opravila' },
  { id: 'calendar', emoji: '📅', name: 'Koledar' },
];

/** The sky outside the window: morning, day, sunset or night. */
const skyAt = (hour: number): ThemeName =>
  hour < 6 || hour >= 19 ? 'evening' : hour < 9 ? 'warm' : hour < 17 ? 'meadow' : 'castle';

export const MyDay = ({ countdown, firstTab, ...props }: DayProps & {
  countdown: CountdownControl; firstTab: DayTab;
}) => {
  const [tab, setTab] = useState(firstTab);
  const hour = useNow().getHours();
  return (
    <>
    <Scenery theme={skyAt(hour)} />
    <HubScreen title="Moj dan" className="my-day">
      <div className="day-tabs" role="group" aria-label="Moj dan">
        {TABS.map(({ id, emoji, name }) => (
          <button type="button" key={id} className={id === tab ? 'selected' : ''} aria-pressed={id === tab} onClick={() => setTab(id)}>
            <span aria-hidden="true">{emoji}</span>{name}
          </button>
        ))}
      </div>
      {tab === 'now' && <NowTab {...props} />}
      {tab === 'countdown' && <CountdownTab countdown={countdown} />}
      {tab === 'chores' && <ChoresTab {...props} />}
      {tab === 'calendar' && <CalendarTab {...props} />}
    </HubScreen>
    </>
  );
};
