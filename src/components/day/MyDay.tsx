import { useState } from 'react';
import type { Progress } from '../../engine/progress';
import type { CountdownControl } from '../../hooks/useCountdown';
import type { Profile } from '../../lib/profiles';
import { PlayScreen } from '../ui';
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

export const MyDay = ({ countdown, firstTab, onClose, ...props }: DayProps & {
  countdown: CountdownControl; firstTab: DayTab; onClose: () => void;
}) => {
  const [tab, setTab] = useState(firstTab);
  return (
    <PlayScreen title="☀️ Moj dan" className="my-day" onBack={onClose}>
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
    </PlayScreen>
  );
};
