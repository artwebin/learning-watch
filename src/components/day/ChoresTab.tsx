import { audio } from '../../engine/audioEngine';
import { choresOn, EVENING_OPENS, isListOpen, toggleChore, USUAL_CHORES, type Chore, type ChoreTime } from '../../engine/chores';
import { dayKey } from '../../engine/progress';
import { useNow } from '../../hooks/useNow';
import { TikaSays } from '../GuidePanel';
import type { DayProps } from './MyDay';

const LISTS: { when: ChoreTime; title: string }[] = [
  { when: 'morning', title: '🌅 Zjutraj' },
  { when: 'evening', title: '🌙 Zvečer' },
];

export const ChoresTab = ({ profile, onEarn }: DayProps) => {
  const now = useNow(30_000);
  const chores = profile.chores ?? USUAL_CHORES;
  const today = dayKey(now);
  const { done, finished } = choresOn(profile.progress, today);
  const lists = LISTS.map(list => ({ ...list, items: chores.filter(c => c.when === list.when) })).filter(l => l.items.length > 0);

  const tick = (chore: Chore) => {
    if (!done.includes(chore.id)) audio.playStep();
    onEarn(p => toggleChore(p, chores, chore, dayKey(new Date())));
  };

  if (lists.length === 0) return <p className="play-note">Seznam je prazen. Starši ga lahko uredijo na začetnem zaslonu pod »Za starše«.</p>;

  const allDone = lists.every(l => finished.includes(l.when));
  return (
    <>
      <TikaSays
        outfit={profile.outfit}
        happy={finished.length > 0}
        text={allDone ? 'Za danes je vse opravljeno. Odlično!' : 'Ko opraviš cel seznam, dobiš zvezdico. Z opravili odklepaš tudi posebna oblačila zame!'}
      />
      <div className="chore-lists">
        {lists.map(({ when, title, items }) => {
          const isOpen = isListOpen(when, now);
          return (
            <section key={when} className={isOpen ? '' : 'closed'} aria-label={title}>
              <h2>{title} {finished.includes(when) && '⭐'}</h2>
              {!isOpen && <p>Odpre se ob {EVENING_OPENS}:00.</p>}
              {items.map(chore => {
                const isDone = done.includes(chore.id);
                return (
                  <button
                    type="button"
                    key={chore.id}
                    className={`chore ${isDone ? 'done' : ''}`}
                    aria-pressed={isDone}
                    disabled={!isOpen}
                    onClick={() => tick(chore)}
                  >
                    <span className="chore-emoji" aria-hidden="true">{chore.emoji}</span>
                    <span>{chore.label}</span>
                    <span className="chore-tick" aria-hidden="true">{isDone ? '✅' : ''}</span>
                  </button>
                );
              })}
            </section>
          );
        })}
      </div>
    </>
  );
};
