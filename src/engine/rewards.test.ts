import { describe, expect, it } from 'vitest';
import { applyWin, countCorrect, currentStreak, DAILY_GOAL, newProgress, type Progress } from './progress';
import { GEAR, isWearing, toggleGear } from './outfit';
import { ALBUM, ALBUM_SIZE, albumStickers, newReward, STREAK_STICKERS } from './rewards';

const today = '2026-03-02';

describe('streak', () => {
  const G = DAILY_GOAL;

  it.each([
    ['nothing yet', {}, 0],
    ['today only', { '2026-03-02': G }, 1],
    ['across the end of a month', { '2026-02-27': G, '2026-02-28': G, '2026-03-01': G + 3, '2026-03-02': G }, 4],
    ['today not finished keeps the streak', { '2026-02-28': G, '2026-03-01': G, '2026-03-02': G - 1 }, 2],
    ['a missed day ends it', { '2026-02-27': G, '2026-02-28': G }, 0],
    ['a day below the goal ends it', { '2026-02-28': G, '2026-03-01': G - 1, '2026-03-02': G }, 1],
  ])('%s', (_, days, expected) => {
    expect(currentStreak(days, today)).toBe(expected);
  });

  it('survives clock changes', () => {
    expect(currentStreak({ '2026-03-28': G, '2026-03-29': G, '2026-03-30': G }, '2026-03-30')).toBe(3);
    expect(currentStreak({ '2026-10-24': G, '2026-10-25': G, '2026-10-26': G }, '2026-10-26')).toBe(3);
  });

  it('remembers the best one', () => {
    let p: Progress = { ...newProgress(), days: { '2026-02-28': G, '2026-03-01': G, '2026-03-02': G - 1 }, bestStreak: 2 };
    p = countCorrect(p, today);
    expect(p.bestStreak).toBe(3);
    expect(countCorrect(p, '2026-04-20').bestStreak).toBe(3);
  });
});

describe('album', () => {
  it('has no sticker twice', () => {
    const all = [...ALBUM.flatMap(t => t.stickers), ...STREAK_STICKERS];
    expect(new Set(all.map(s => s.emoji)).size).toBe(all.length);
    expect(new Set(all.map(s => s.name)).size).toBe(all.length);
  });

  it('gives one for every ten stars and keeps the earlier ones', () => {
    expect(albumStickers('luka', 9)).toEqual([]);
    const four = albumStickers('luka', 48);
    expect(four).toHaveLength(4);
    expect(albumStickers('luka', 50).slice(0, 4)).toEqual(four);
    expect(new Set(albumStickers('luka', 9999)).size).toBe(ALBUM_SIZE);
  });

  it('keeps the new pages for those who have filled the first four', () => {
    const first = ALBUM.slice(0, 4).flatMap(t => t.stickers);
    expect(new Set(albumStickers('luka', 480))).toEqual(new Set(first));
    expect(first).not.toContain(albumStickers('luka', 490).at(-1));
  });

  it('is different for every child', () => {
    // Chance alone gives two of the first ten in common; similar ids must not give many more.
    const ids = Array.from({ length: 40 }, (_, i) => `mfz1a2b3-${i}`);
    const firstTen = ids.map(id => new Set(albumStickers(id, 100)));
    const shared = firstTen.slice(1).map((s, i) => [...s].filter(x => firstTen[i].has(x)).length);
    expect(shared.reduce((a, b) => a + b, 0) / shared.length).toBeLessThan(3.2);
    expect(new Set(ids.map(id => albumStickers(id, 10)[0].name)).size).toBeGreaterThan(15);
  });
});

describe('newReward', () => {
  const answer = (p: Progress) => countCorrect(applyWin(p), today);
  const at = (over: Partial<Progress>): Progress => ({ ...newProgress(), maxUnlockedPhase: 9, currentPhase: 1, ...over });

  it('is silent for an ordinary answer', () => {
    const p = at({ score: 3 });
    expect(newReward(p, answer(p), 'a', today)).toBeNull();
  });

  it('joins a new stage with the daily goal', () => {
    const p = at({ maxUnlockedPhase: 1, score: 4, phaseWins: { 1: 4 }, days: { [today]: 4 } });
    expect(newReward(p, answer(p), 'a', today)).toMatchObject({ phase: 2, streak: 1, stickers: [], gear: [{ id: 'bow' }, { id: 'straw-hat' }] });
  });

  it('celebrates the goal once a day', () => {
    const p = at({ score: 5, days: { [today]: DAILY_GOAL } });
    expect(newReward(p, answer(p), 'a', today)).toBeNull();
  });

  it('gives the next album sticker at ten stars', () => {
    const p = at({ score: 9, days: { [today]: 9 } });
    expect(newReward(p, answer(p), 'a', today)?.stickers).toEqual(albumStickers('a', 10));
    const full = at({ score: ALBUM_SIZE * 10 + 9, days: { [today]: 9 } });
    expect(newReward(full, answer(full), 'a', today)).toBeNull();
  });

  it('gives a streak sticker only the first time', () => {
    const days = { '2026-02-28': 5, '2026-03-01': 5, [today]: 4 };
    const first = at({ days, bestStreak: 2 });
    expect(newReward(first, answer(first), 'a', today)).toMatchObject({ streak: 3, stickers: [{ emoji: '🥉' }] });
    const again = at({ days, bestStreak: 5 });
    expect(newReward(again, answer(again), 'a', today)).toMatchObject({ streak: 3, stickers: [] });
  });
});

describe('outfit', () => {
  it('has one thing per slot and takes it off again', () => {
    const [cap, party] = GEAR.filter(g => g.slot === 'head');
    const first = toggleGear({ neck: 'bow' }, cap);
    const second = toggleGear(first, party);
    expect(isWearing(second, cap)).toBe(false);
    expect(second).toEqual({ neck: 'bow', head: party.id });
    expect(toggleGear(second, party)).toEqual({ neck: 'bow' });
  });
});
