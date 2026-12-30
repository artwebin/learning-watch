import { sameFace, type Time } from './clockMath';
import type { Plant, PlantId, ProduceId } from './home';
import type { DishId, Pot } from './kitchen';
import { PHASES, SPEEDRUN_PHASE, WINS_TO_UNLOCK, type Phase, type ReviewItem, type Task } from './gameEngine';

export interface Progress {
  maxUnlockedPhase: Phase;
  currentPhase: Phase;
  score: number;
  phaseWins: Partial<Record<Phase, number>>;
  speedrunHighscore: number;
  /** Tasks answered wrong, oldest first. Each leaves once it is solved at the first try. */
  review: ReviewItem[];
  /** Per kind of task: was each of the latest ones solved at the first try? Newest last. */
  recent: Partial<Record<Phase, boolean[]>>;
  /** Correct answers per day, keyed by dayKey(). */
  days: Record<string, number>;
  /** Most days in a row with the daily goal reached. */
  bestStreak: number;
  /** Phases whose lesson was finished or skipped. */
  lessons: Phase[];
  /** Best results in the playground. Lower is better in every game. */
  games: Partial<Record<GameKey, number>>;
  /** Ticked chores of the latest day on which any was ticked. */
  chores: ChoreDay;
  /** Morning and evening lists finished so far. */
  choreSets: number;
  /** Calendar questions answered right at the first try. */
  calendarWins: number;
  /** Tika's task of the latest day on which the child worked on it. */
  mission: MissionDay;
  home: HomeState;
}

/** Tika's house. */
export interface HomeState {
  /** Stars spent so far; the collected ones in "score" never go down. */
  spent: number;
  /** Ids of the bought things, and of those that now stand in the rooms. */
  owned: string[];
  shown: string[];
  /** The beds of the garden and then of the field; null is an empty one. */
  beds: (Plant | null)[];
  /** Everything picked so far; what was eaten since then is counted in "used". */
  picked: Partial<Record<PlantId, number>>;
  used: Partial<Record<ProduceId, number>>;
  /** What is being made in the kitchen; null is an empty pot. */
  pots: (Pot | null)[];
  /** How many times Tika has eaten each dish. */
  served: Partial<Record<DishId, number>>;
  /** How full Tika is on this day. */
  fed: { day: string; hearts: number };
  /** Tika's alarm, set on this day for the next morning. */
  alarm: ({ day: string } & Time) | null;
}

export const MISSION_IDS = ['balloons', 'workshop', 'memory', 'railway', 'day', 'bakery', 'tasks'] as const;
export type MissionId = (typeof MISSION_IDS)[number];

export interface MissionDay {
  day: string;
  /** Kept once begun, so a new stage doesn't swap the task in the middle of the day. */
  id: MissionId;
  count: number;
  done: boolean;
}

export interface ChoreDay {
  day: string;
  done: string[];
  /** Lists already rewarded that day, so ticking again gives nothing more. */
  finished: string[];
}

export const GAME_KEYS = ['memory-digits', 'memory-words', 'sense-10', 'sense-30', 'sense-60'] as const;
export type GameKey = (typeof GAME_KEYS)[number];

export const MAX_REVIEW = 20;
export const MAX_RECENT = 10;
export const MAX_DAYS = 366;
/** Correct answers that make a day count. Low on purpose: a few minutes are enough. */
export const DAILY_GOAL = 5;

export const newProgress = (): Progress => ({
  maxUnlockedPhase: 1,
  currentPhase: 1,
  score: 0,
  phaseWins: {},
  speedrunHighscore: 0,
  review: [],
  recent: {},
  days: {},
  bestStreak: 0,
  lessons: [],
  games: {},
  chores: { day: '', done: [], finished: [] },
  choreSets: 0,
  calendarWins: 0,
  mission: { day: '', id: 'tasks', count: 0, done: false },
  home: { spent: 0, owned: [], shown: [], beds: Array<null>(12).fill(null), picked: {}, used: {}, pots: [null, null], served: {}, fed: { day: '', hearts: 0 }, alarm: null },
});

/** Adds one correct answer; on the highest phase it may unlock and enter the next one. */
export const applyWin = (progress: Progress): Progress => {
  const phase = progress.currentPhase;
  const wins = (progress.phaseWins[phase] ?? 0) + 1;
  const next: Progress = {
    ...progress,
    score: progress.score + 1,
    phaseWins: { ...progress.phaseWins, [phase]: wins },
  };

  const following = PHASES[PHASES.indexOf(phase) + 1];
  if (phase === progress.maxUnlockedPhase && following && wins >= WINS_TO_UNLOCK[phase]) {
    next.maxUnlockedPhase = next.currentPhase = following;
  }
  return next;
};

/** The speedrun has no wins to count: one with at least a point opens what comes after it. */
export const openAfterSpeedrun = (progress: Progress): Progress => {
  const following = PHASES[PHASES.indexOf(SPEEDRUN_PHASE) + 1];
  return progress.maxUnlockedPhase === SPEEDRUN_PHASE && progress.speedrunHighscore > 0
    ? { ...progress, maxUnlockedPhase: following } : progress;
};

export const finishSpeedrun = (progress: Progress, score: number): Progress =>
  openAfterSpeedrun({ ...progress, speedrunHighscore: Math.max(progress.speedrunHighscore, score) });

/** A badge is for finishing the phase itself, also when it was unlocked from the start. */
export const isPhaseFinished = (progress: Progress, phase: Phase): boolean =>
  phase === SPEEDRUN_PHASE
    ? progress.speedrunHighscore > 0
    : (progress.phaseWins[phase] ?? 0) >= WINS_TO_UNLOCK[phase];

/** A lesson opens by itself once, and never on a phase the child has already mastered. */
export const needsLesson = (progress: Progress, phase: Phase): boolean =>
  phase !== SPEEDRUN_PHASE && !progress.lessons.includes(phase) && !isPhaseFinished(progress, phase);

export const markLesson = (progress: Progress, phase: Phase): Progress =>
  progress.lessons.includes(phase) ? progress : { ...progress, lessons: [...progress.lessons, phase] };

export const isGameRecord = (progress: Progress, key: GameKey, result: number): boolean =>
  result < (progress.games[key] ?? Infinity);

export const recordGame = (progress: Progress, key: GameKey, result: number): Progress =>
  isGameRecord(progress, key, result) ? { ...progress, games: { ...progress.games, [key]: result } } : progress;

const withoutTask = (review: ReviewItem[], task: Pick<Task, 'kind' | 'target'>) =>
  review.filter(item => item.kind !== task.kind || !sameFace(item, task.target));

export const recordMistake = (progress: Progress, task: Pick<Task, 'kind' | 'target'>): Progress => ({
  ...progress,
  review: [...withoutTask(progress.review, task), { kind: task.kind, ...task.target }].slice(-MAX_REVIEW),
});

export const clearMistake = (progress: Progress, task: Pick<Task, 'kind' | 'target'>): Progress => ({
  ...progress,
  review: withoutTask(progress.review, task),
});

/** Local date as 2026-01-31, so text order is also date order. */
export const dayKey = (date: Date): string =>
  [date.getFullYear(), String(date.getMonth() + 1).padStart(2, '0'), String(date.getDate()).padStart(2, '0')].join('-');

/** Call once per task, with the outcome of the first answer. */
export const recordFirstAnswer = (progress: Progress, kind: Phase, correct: boolean): Progress => ({
  ...progress,
  recent: { ...progress.recent, [kind]: [...(progress.recent[kind] ?? []), correct].slice(-MAX_RECENT) },
});

export const latestDays = (days: Record<string, number>): Record<string, number> =>
  Object.fromEntries(Object.entries(days).sort(([a], [b]) => a.localeCompare(b)).slice(-MAX_DAYS));

export const dayBefore = (day: string): string => {
  const [year, month, date] = day.split('-').map(Number);
  return dayKey(new Date(year, month - 1, date - 1));
};

/** Days in a row with the goal reached. Today still has time, so it only counts once it is done. */
export const currentStreak = (days: Record<string, number>, today: string): number => {
  const isDone = (day: string) => (days[day] ?? 0) >= DAILY_GOAL;
  let streak = 0;
  for (let day = isDone(today) ? today : dayBefore(today); isDone(day); day = dayBefore(day)) streak++;
  return streak;
};

export const countCorrect = (progress: Progress, today: string): Progress => {
  const days = latestDays({ ...progress.days, [today]: (progress.days[today] ?? 0) + 1 });
  return { ...progress, days, bestStreak: Math.max(progress.bestStreak, currentStreak(days, today)) };
};
