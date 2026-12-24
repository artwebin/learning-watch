import type { ChoreDay, Progress } from './progress';

export type ChoreTime = 'morning' | 'evening';

export interface Chore {
  id: string;
  emoji: string;
  label: string;
  when: ChoreTime;
}

/** Used until the parents make their own list. */
export const USUAL_CHORES: readonly Chore[] = [
  { id: 'bed', emoji: '🛏️', label: 'Pospravljanje postelje', when: 'morning' },
  { id: 'dress', emoji: '👕', label: 'Oblačenje', when: 'morning' },
  { id: 'teeth-morning', emoji: '🪥', label: 'Umivanje zob', when: 'morning' },
  { id: 'toys', emoji: '🧸', label: 'Pospravljanje igrač', when: 'evening' },
  { id: 'bag', emoji: '🎒', label: 'Priprava torbe za jutri', when: 'evening' },
  { id: 'teeth-evening', emoji: '🪥', label: 'Umivanje zob', when: 'evening' },
  { id: 'pyjamas', emoji: '🌙', label: 'Oblačenje pižame', when: 'evening' },
];

export const CHORE_EMOJI = ['⭐', '🧹', '🐶', '🪴', '📖', '🎹', '🥛', '👟', '🧺', '🚿'];
export const MAX_CHORES = 8;
export const MAX_CHORE_LABEL = 40;

/** The evening list opens in the afternoon, so nobody can finish the evening at breakfast. */
export const EVENING_OPENS = 15;

export const isListOpen = (when: ChoreTime, now: Date): boolean => when === 'morning' || now.getHours() >= EVENING_OPENS;

/** Every day begins with nothing ticked. */
export const choresOn = ({ chores }: Progress, today: string): ChoreDay =>
  chores.day === today ? chores : { day: today, done: [], finished: [] };

/** Ticks or unticks one. A finished list gives a star, once a day. */
export const toggleChore = (progress: Progress, chores: readonly Chore[], chore: Chore, today: string): Progress => {
  const { done, finished } = choresOn(progress, today);
  if (done.includes(chore.id)) {
    return { ...progress, chores: { day: today, finished, done: done.filter(id => id !== chore.id) } };
  }
  const nowDone = [...done, chore.id];
  const isComplete = chores.filter(c => c.when === chore.when).every(c => nowDone.includes(c.id));
  const isWon = isComplete && !finished.includes(chore.when);
  return {
    ...progress,
    chores: { day: today, done: nowDone, finished: isWon ? [...finished, chore.when] : finished },
    score: progress.score + (isWon ? 1 : 0),
    choreSets: progress.choreSets + (isWon ? 1 : 0),
  };
};
