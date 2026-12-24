import { DAY_EVENTS, eventTime, type DayEvent, type Routine } from './routine';

export interface TodayEvent extends DayEvent {
  /** Minutes from now; negative when it has already begun. */
  minutes: number;
}

const isWeekend = (date: Date) => date.getDay() === 0 || date.getDay() === 6;

const eventsOf = (routine: Routine, date: Date, minutesToMidnight: number): TodayEvent[] =>
  DAY_EVENTS.flatMap(event => {
    const time = eventTime(routine, event.id);
    if (!time || (event.id === 'school' && isWeekend(date))) return [];
    return [{ ...event, time, minutes: minutesToMidnight + time.hour * 60 + time.minute }];
  }).sort((a, b) => a.minutes - b.minutes);

/** Today's events in order, with the distance from now. There is no school at the weekend. */
export const eventsToday = (routine: Routine, now: Date): TodayEvent[] =>
  eventsOf(routine, now, -(now.getHours() * 60 + now.getMinutes()));

/** What comes next, late in the evening also tomorrow's first event. */
export const nextEvent = (routine: Routine, now: Date): TodayEvent | null => {
  const later = eventsToday(routine, now).find(e => e.minutes > 0);
  if (later) return later;
  const tomorrow = new Date(now.getFullYear(), now.getMonth(), now.getDate() + 1);
  return eventsOf(routine, tomorrow, 24 * 60 - (now.getHours() * 60 + now.getMinutes()))[0] ?? null;
};

/** For this long an event is "now". */
export const NOW_MINUTES = 10;

export const currentEvent = (routine: Routine, now: Date): TodayEvent | null =>
  eventsToday(routine, now).filter(e => e.minutes <= 0 && e.minutes > -NOW_MINUTES).at(-1) ?? null;

/* --- Countdown --- */

export interface Countdown {
  emoji: string;
  label: string;
  /** Whole length and the moment of the end, in milliseconds. */
  total: number;
  endsAt: number;
}

export const MAX_COUNTDOWN = 60;

/** 125000 ms is "2:05". Rounded up, so that 0:00 only shows when it is really over. */
export const countdownText = (milliseconds: number): string => {
  const seconds = Math.max(0, Math.ceil(milliseconds / 1000));
  return `${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, '0')}`;
};
