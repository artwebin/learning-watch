import type { Time } from './clockMath';

export type EventId = 'wake' | 'breakfast' | 'school' | 'lunch' | 'homework' | 'play' | 'dinner' | 'sleep';

/** Times changed by the parents; null switches an event off, a missing one keeps its usual time. */
export type Routine = Partial<Record<EventId, Time | null>>;

export interface DayEvent {
  id: EventId;
  emoji: string;
  /** For the parents' list. */
  label: string;
  /** For the child, before "Nastavi uro na:". */
  text: string;
  /** After "do": do večerje, do spanja. */
  until: string;
  /** Usual time, in the 24-hour format. */
  time: Time;
}

export const DAY_EVENTS: readonly DayEvent[] = [
  { id: 'wake', emoji: '⏰', label: 'Bujenje', text: 'Čas je, da vstaneš!', until: 'bujenja', time: { hour: 6, minute: 45 } },
  { id: 'breakfast', emoji: '🥣', label: 'Zajtrk', text: 'Čas je za zajtrk!', until: 'zajtrka', time: { hour: 7, minute: 0 } },
  { id: 'school', emoji: '🎒', label: 'Šola', text: 'Čas je za šolo!', until: 'šole', time: { hour: 8, minute: 15 } },
  { id: 'lunch', emoji: '🍽️', label: 'Kosilo', text: 'Čas je za kosilo!', until: 'kosila', time: { hour: 13, minute: 0 } },
  { id: 'homework', emoji: '✏️', label: 'Domača naloga', text: 'Čas je za domačo nalogo!', until: 'domače naloge', time: { hour: 14, minute: 30 } },
  { id: 'play', emoji: '⚽', label: 'Igra', text: 'Čas je za igro!', until: 'igre', time: { hour: 16, minute: 0 } },
  { id: 'dinner', emoji: '🍲', label: 'Večerja', text: 'Čas je za večerjo!', until: 'večerje', time: { hour: 18, minute: 30 } },
  { id: 'sleep', emoji: '😴', label: 'Spanje', text: 'Čas je za spanje!', until: 'spanja', time: { hour: 20, minute: 0 } },
];

export const eventTime = (routine: Routine, id: EventId): Time | null => {
  const own = routine[id];
  return own === undefined ? DAY_EVENTS.find(e => e.id === id)!.time : own;
};

export const isTimeOfDay = ({ hour, minute }: Time): boolean =>
  Number.isInteger(hour) && hour >= 0 && hour <= 23 && Number.isInteger(minute) && minute >= 0 && minute <= 59;

/** Tells apart 8:00 in the morning and in the evening while the child only knows the numbers up to 12. */
export const dayPart = (hour: number): string => {
  if (hour < 4 || hour >= 22) return 'ponoči';
  if (hour < 10) return 'zjutraj';
  if (hour < 12) return 'dopoldne';
  return hour < 18 ? 'popoldne' : 'zvečer';
};
