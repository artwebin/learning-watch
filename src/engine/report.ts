import { PHASES, type Phase } from './gameEngine';
import { dayKey, type Progress } from './progress';

export interface DayCount {
  date: Date;
  correct: number;
}

/** The last seven days, today last. */
export const lastWeek = (progress: Progress, today: Date): DayCount[] =>
  Array.from({ length: 7 }, (_, i) => {
    // Calendar arithmetic, because a day with a clock change isn't 24 hours long
    const date = new Date(today.getFullYear(), today.getMonth(), today.getDate() - 6 + i);
    return { date, correct: progress.days[dayKey(date)] ?? 0 };
  });

export type Rating = 'good' | 'practice' | 'help';

/** Fewer answers than this say more about luck than about knowledge. */
export const MIN_ANSWERS = 5;

export interface SkillReport {
  answers: number;
  firstTry: number;
  rating: Rating | null;
}

export const skillReport = (progress: Progress, kind: Phase): SkillReport => {
  const recent = progress.recent[kind] ?? [];
  const firstTry = recent.filter(Boolean).length;
  const share = firstTry / recent.length;
  return {
    answers: recent.length,
    firstTry,
    rating: recent.length < MIN_ANSWERS ? null : share >= 0.8 ? 'good' : share >= 0.5 ? 'practice' : 'help',
  };
};

/** Kinds of tasks that need more practice, the weakest first. */
export const weakSkills = (progress: Progress): Phase[] =>
  PHASES
    .map(phase => ({ phase, ...skillReport(progress, phase) }))
    .filter(({ rating }) => rating === 'practice' || rating === 'help')
    .sort((a, b) => a.firstTry / a.answers - b.firstTry / b.answers)
    .map(({ phase }) => phase);
