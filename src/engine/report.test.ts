import { describe, expect, it } from 'vitest';
import { countCorrect, dayKey, latestDays, MAX_DAYS, MAX_RECENT, newProgress, recordFirstAnswer, type Progress } from './progress';
import type { Phase } from './gameEngine';
import { lastWeek, skillReport, weakSkills } from './report';

const withAnswers = (progress: Progress, kind: Phase, answers: string): Progress =>
  [...answers].reduce((p, a) => recordFirstAnswer(p, kind, a === '1'), progress);

describe('days', () => {
  it('uses the local date', () => {
    expect(dayKey(new Date(2026, 0, 5, 0, 10))).toBe('2026-01-05');
    expect(dayKey(new Date(2026, 11, 31, 23, 50))).toBe('2026-12-31');
  });

  it('counts correct answers per day', () => {
    let p = countCorrect(newProgress(), '2026-01-05');
    p = countCorrect(p, '2026-01-05');
    p = countCorrect(p, '2026-01-06');
    expect(p.days).toEqual({ '2026-01-05': 2, '2026-01-06': 1 });
  });

  it('drops the oldest days', () => {
    const days = Object.fromEntries(Array.from({ length: MAX_DAYS + 3 }, (_, i) => [dayKey(new Date(2025, 0, 1 + i)), 1]));
    const kept = Object.keys(latestDays(days));
    expect(kept).toHaveLength(MAX_DAYS);
    expect(kept[0]).toBe('2025-01-04');
  });
});

describe('lastWeek', () => {
  it('ends with today and fills days without practice', () => {
    const p = { ...newProgress(), days: { '2026-02-27': 4, '2026-03-02': 7, '2026-02-01': 9 } };
    const week = lastWeek(p, new Date(2026, 2, 2, 18));
    expect(week.map(d => dayKey(d.date))).toEqual([
      '2026-02-24', '2026-02-25', '2026-02-26', '2026-02-27', '2026-02-28', '2026-03-01', '2026-03-02',
    ]);
    expect(week.map(d => d.correct)).toEqual([0, 0, 0, 4, 0, 0, 7]);
  });

  it.each([[2026, 2, 30], [2026, 9, 26]])('has seven different days around a clock change (%i-%i-%i)', (y, m, d) => {
    const week = lastWeek(newProgress(), new Date(y, m, d, 0, 30));
    expect(new Set(week.map(w => dayKey(w.date))).size).toBe(7);
    expect(dayKey(week[6].date)).toBe(dayKey(new Date(y, m, d)));
  });
});

describe('skillReport', () => {
  it('waits for enough answers', () => {
    expect(skillReport(newProgress(), 3)).toEqual({ answers: 0, firstTry: 0, rating: null });
    expect(skillReport(withAnswers(newProgress(), 3, '0000'), 3).rating).toBeNull();
  });

  it.each([['11111', 'good'], ['1111000', 'practice'], ['11000', 'help'], ['1111111100', 'good']])('%s is %s', (answers, rating) => {
    expect(skillReport(withAnswers(newProgress(), 3, answers), 3).rating).toBe(rating);
  });

  it('forgets old mistakes', () => {
    const p = withAnswers(newProgress(), 3, '0000000000' + '1'.repeat(MAX_RECENT));
    expect(skillReport(p, 3)).toEqual({ answers: MAX_RECENT, firstTry: MAX_RECENT, rating: 'good' });
  });

  it('lists the weakest skill first and leaves out what goes well', () => {
    let p = withAnswers(newProgress(), 1, '11111');
    p = withAnswers(p, 2, '11100');
    p = withAnswers(p, 10, '10000');
    p = withAnswers(p, 4, '000');
    expect(weakSkills(p)).toEqual([10, 2]);
  });
});
