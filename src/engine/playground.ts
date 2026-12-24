import { sameFace, type Time } from './clockMath';
import {
  combineOptions, formatDigital, formatTime, generateDigitalOptions, generateSpokenOptions, generateTimeForPhase,
  isUnlocked, neighbourHour, pick, shuffle, SPOKEN_PHASE, type Option, type Phase,
} from './gameEngine';
import { DAY_EVENTS, eventTime, type DayEvent, type Routine } from './routine';
import { spokenTime } from './slovenianTime';

/* --- Pairs --- */

export type MemoryKind = 'digits' | 'words';

export interface MemoryCard {
  /** Two cards with the same number belong together. */
  pair: number;
  time: Time;
  /** Written time; empty on the card with the clock. */
  label: string;
}

export const PAIRS = 6;
const DIGIT_PHASES: readonly Phase[] = [1, 2, 3, 4];

/** Clocks and written times, only of the kinds the child has already met. */
export const createDeck = (kind: MemoryKind, maxUnlockedPhase: Phase): MemoryCard[] => {
  const phases = kind === 'words' ? [SPOKEN_PHASE] : DIGIT_PHASES.filter(p => isUnlocked(p, maxUnlockedPhase));
  const times: Time[] = [];
  while (times.length < PAIRS) {
    const time = generateTimeForPhase(pick(phases));
    if (!times.some(t => sameFace(t, time))) times.push(time);
  }
  return shuffle(times.flatMap((time, pair) => [
    { pair, time, label: '' },
    { pair, time, label: kind === 'words' ? spokenTime(time) : formatTime(time) },
  ]));
};

/* --- Feeling for time --- */

export const SENSE_SECONDS = [10, 30, 60] as const;
export type SenseSeconds = (typeof SENSE_SECONDS)[number];

export interface SenseResult {
  /** Seconds that really passed, to one decimal. */
  seconds: number;
  /** Difference from the goal, to one decimal. */
  off: number;
  verdict: 'perfect' | 'close' | 'early' | 'late';
}

export const senseResult = (goal: SenseSeconds, milliseconds: number): SenseResult => {
  const tenths = Math.round(milliseconds / 100);
  const off = Math.abs(tenths - goal * 10) / 10;
  const share = off / goal;
  return {
    seconds: tenths / 10,
    off,
    verdict: share <= 0.05 ? 'perfect' : share <= 0.2 ? 'close' : tenths < goal * 10 ? 'early' : 'late',
  };
};

/* --- Putting the day in order --- */

export interface DayCard extends DayEvent {
  /** Minutes since the early morning, so that going to bed after midnight still ends the day. */
  order: number;
}

export const DAY_CARDS = 5;
const DAY_BEGINS = 4;

const toCard = (event: DayEvent, time: Time): DayCard => ({
  ...event,
  time,
  order: ((time.hour - DAY_BEGINS + 24) % 24) * 60 + time.minute,
});

/** Some events of the child's own day; the usual day when too few are switched on. */
export const createDay = (routine: Routine): DayCard[] => {
  const own = DAY_EVENTS.flatMap(event => {
    const time = eventTime(routine, event.id);
    return time ? [toCard(event, time)] : [];
  });
  const cards = own.length >= 3 ? own : DAY_EVENTS.map(event => toCard(event, event.time));
  return shuffle(cards).slice(0, DAY_CARDS);
};

/** The card that should come before the chosen one, or null when the choice is right. Equal times fit either way. */
export const earlierCard = (left: readonly DayCard[], chosen: DayCard): DayCard | null => {
  const first = left.reduce((a, b) => (b.order < a.order ? b : a));
  return first.order < chosen.order ? first : null;
};

/* --- Duel --- */

export type DuelLevel = 1 | 2 | 3;
export const DUEL_GOAL = 5;

export interface DuelTask {
  time: Time;
  options: Option[];
}

const digital = (time: Time): Option => ({ time, label: formatDigital(time) });

const createDuelOnce = (level: DuelLevel): DuelTask => {
  if (level === 1) {
    const time = generateTimeForPhase(pick([1, 2]));
    const wrong = { hour: neighbourHour(time.hour), minute: 30 - time.minute };
    return { time, options: combineOptions(time, wrong).map(digital) };
  }
  if (level === 3 && Math.random() < 0.5) {
    const time = generateTimeForPhase(SPOKEN_PHASE);
    return { time, options: generateSpokenOptions(time).map(t => ({ time: t, label: spokenTime(t) })) };
  }
  const time = generateTimeForPhase(level === 2 ? 4 : 5);
  return { time, options: generateDigitalOptions(time).map(digital) };
};

/** A clock with four answers. Each child gets their own, so different levels can compete. */
export const createDuelTask = (level: DuelLevel, previous?: DuelTask): DuelTask => {
  let task = createDuelOnce(level);
  while (previous && sameFace(previous.time, task.time)) task = createDuelOnce(level);
  return task;
};
