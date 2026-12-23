import { sameFace } from './clockMath';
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
}

export const MAX_REVIEW = 20;
export const MAX_RECENT = 10;
export const MAX_DAYS = 366;

export const newProgress = (): Progress => ({
  maxUnlockedPhase: 1,
  currentPhase: 1,
  score: 0,
  phaseWins: {},
  speedrunHighscore: 0,
  review: [],
  recent: {},
  days: {},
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

/** A badge is for finishing the phase itself, also when it was unlocked from the start. */
export const isPhaseFinished = (progress: Progress, phase: Phase): boolean =>
  phase === SPEEDRUN_PHASE
    ? progress.speedrunHighscore > 0
    : (progress.phaseWins[phase] ?? 0) >= WINS_TO_UNLOCK[phase];

const withoutTask = (review: ReviewItem[], task: Task) =>
  review.filter(item => item.kind !== task.kind || !sameFace(item, task.target));

export const recordMistake = (progress: Progress, task: Task): Progress => ({
  ...progress,
  review: [...withoutTask(progress.review, task), { kind: task.kind, ...task.target }].slice(-MAX_REVIEW),
});

export const clearMistake = (progress: Progress, task: Task): Progress => ({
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

export const countCorrect = (progress: Progress, today: string): Progress => ({
  ...progress,
  days: latestDays({ ...progress.days, [today]: (progress.days[today] ?? 0) + 1 }),
});
