import { describe, expect, it } from 'vitest';
import { sameFace } from './clockMath';
import {
  createDay, createDeck, createDuelTask, DAY_CARDS, earlierCard, PAIRS, senseResult, type DuelLevel, type DuelTask,
} from './playground';
import { isGameRecord, newProgress, recordGame } from './progress';
import { DAY_EVENTS } from './routine';

describe('pairs', () => {
  it.each(['digits', 'words'] as const)('has one clock and one label for each of the %s', kind => {
    for (let i = 0; i < 300; i++) {
      const deck = createDeck(kind, 9);
      expect(deck).toHaveLength(PAIRS * 2);
      expect(new Set(deck.filter(c => c.label).map(c => c.label)).size).toBe(PAIRS);
      for (let pair = 0; pair < PAIRS; pair++) {
        const [a, b] = deck.filter(c => c.pair === pair);
        expect(a.time).toEqual(b.time);
        expect(Boolean(a.label)).not.toBe(Boolean(b.label));
      }
    }
  });

  it('asks a beginner only for full hours', () => {
    for (const card of createDeck('digits', 1)) expect(card.time.minute).toBe(0);
  });
});

describe('feeling for time', () => {
  it.each([
    [10, 10_000, 10, 0, 'perfect'],
    [10, 8_440, 8.4, 1.6, 'close'],
    [10, 6_000, 6, 4, 'early'],
    [30, 41_260, 41.3, 11.3, 'late'],
    [60, 57_100, 57.1, 2.9, 'perfect'],
  ] as const)('goal %i s, pressed after %i ms', (goal, ms, seconds, off, verdict) => {
    expect(senseResult(goal, ms)).toEqual({ seconds, off, verdict });
  });
});

describe('order of the day', () => {
  it('takes the times and the switched-off events of the child', () => {
    for (let i = 0; i < 100; i++) {
      const cards = createDay({ school: null, wake: { hour: 5, minute: 30 } });
      expect(cards).toHaveLength(DAY_CARDS);
      expect(cards.some(c => c.id === 'school')).toBe(false);
      expect(cards.find(c => c.id === 'wake')?.time ?? { hour: 5, minute: 30 }).toEqual({ hour: 5, minute: 30 });
    }
  });

  it('falls back to the usual day', () => {
    const none = Object.fromEntries(DAY_EVENTS.map(e => [e.id, null]));
    expect(createDay(none)).toHaveLength(DAY_CARDS);
  });

  it('accepts only the earliest, and either of two at the same time', () => {
    const none = Object.fromEntries(DAY_EVENTS.map(e => [e.id, null]));
    const cards = createDay({
      ...none, wake: { hour: 7, minute: 0 }, breakfast: { hour: 7, minute: 0 }, sleep: { hour: 0, minute: 15 },
    });
    const card = (id: string) => cards.find(c => c.id === id)!;
    expect(earlierCard(cards, card('wake'))).toBeNull();
    expect(earlierCard(cards, card('breakfast'))).toBeNull();
    expect(earlierCard(cards, card('sleep'))?.time.hour).toBe(7); // after midnight is still the end of the day
    expect(earlierCard([card('sleep')], card('sleep'))).toBeNull();
  });
});

describe('duel', () => {
  it.each([1, 2, 3] as DuelLevel[])('level %i gives four different answers with one right', level => {
    let previous: DuelTask | undefined;
    for (let i = 0; i < 1000; i++) {
      const task: DuelTask = createDuelTask(level, previous);
      expect(new Set(task.options.map(o => o.label)).size).toBe(4);
      expect(task.options.filter(o => sameFace(o.time, task.time))).toHaveLength(1);
      if (level === 1) for (const o of task.options) expect(o.time.minute % 30).toBe(0);
      if (previous) expect(sameFace(previous.time, task.time)).toBe(false);
      previous = task;
    }
  });
});

it('keeps the lowest result of a game', () => {
  let p = recordGame(newProgress(), 'sense-10', 1.2);
  expect(isGameRecord(p, 'sense-10', 1.2)).toBe(false);
  p = recordGame(recordGame(p, 'sense-10', 3), 'memory-words', 9);
  expect(p.games).toEqual({ 'sense-10': 1.2, 'memory-words': 9 });
  expect(recordGame(p, 'sense-10', 0).games['sense-10']).toBe(0);
});
