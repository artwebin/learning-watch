import { describe, expect, it } from 'vitest';
import { createCalendarQuestion, monthGrid, seasonOf, weekdayIndex, WEEKDAYS } from './calendar';
import { choresOn, isListOpen, toggleChore, USUAL_CHORES } from './chores';
import { newProgress, type Progress } from './progress';
import { countdownText, currentEvent, eventsToday, nextEvent } from './today';

/** 2026-03-02 is a Monday. */
const at = (day: number, hour: number, minute = 0) => new Date(2026, 2, day, hour, minute);

describe('what comes next', () => {
  it('counts the minutes to the next event', () => {
    expect(nextEvent({}, at(2, 17, 10))).toMatchObject({ id: 'dinner', minutes: 80 });
    expect(nextEvent({ dinner: null }, at(2, 17, 10))).toMatchObject({ id: 'sleep', minutes: 170 });
  });

  it('looks into tomorrow in the evening', () => {
    expect(nextEvent({}, at(2, 21))).toMatchObject({ id: 'wake', minutes: 585 });
    const only = { wake: null, breakfast: null, lunch: null, homework: null, play: null, dinner: null, sleep: null };
    expect(nextEvent(only, at(2, 21))).toMatchObject({ id: 'school', minutes: 675 });
    expect(nextEvent(only, at(6, 21))).toBeNull(); // Friday evening
  });

  it('has no school at the weekend', () => {
    expect(eventsToday({}, at(6, 7)).some(e => e.id === 'school')).toBe(true);
    expect(eventsToday({}, at(7, 7)).some(e => e.id === 'school')).toBe(false);
  });

  it('calls an event current for ten minutes', () => {
    expect(currentEvent({}, at(2, 18, 29))).toBeNull();
    expect(currentEvent({}, at(2, 18, 30))?.id).toBe('dinner');
    expect(currentEvent({}, at(2, 18, 39))?.id).toBe('dinner');
    expect(currentEvent({}, at(2, 18, 40))).toBeNull();
  });

  it('writes the time left', () => {
    expect([125_000, 59_001, 1, 0, -5].map(countdownText)).toEqual(['2:05', '1:00', '0:01', '0:00', '0:00']);
  });
});

describe('chores', () => {
  const today = '2026-03-02';
  const tickAll = (p: Progress, when: string, day = today) =>
    USUAL_CHORES.filter(c => c.when === when).reduce((q, c) => toggleChore(q, USUAL_CHORES, c, day), p);

  it('gives one star for a whole list and only once a day', () => {
    let p = tickAll(newProgress(), 'morning');
    expect(p).toMatchObject({ score: 1, choreSets: 1, chores: { finished: ['morning'] } });
    p = toggleChore(p, USUAL_CHORES, USUAL_CHORES[0], today);
    expect(choresOn(p, today).done).not.toContain('bed');
    p = toggleChore(p, USUAL_CHORES, USUAL_CHORES[0], today);
    expect(p.score).toBe(1);
    expect(tickAll(p, 'evening')).toMatchObject({ score: 2, choreSets: 2 });
  });

  it('starts again the next day', () => {
    const p = tickAll(newProgress(), 'morning');
    expect(choresOn(p, '2026-03-03').done).toEqual([]);
    expect(tickAll(p, 'morning', '2026-03-03').choreSets).toBe(2);
  });

  it('opens the evening list in the afternoon', () => {
    expect(isListOpen('evening', at(2, 14, 59))).toBe(false);
    expect(isListOpen('evening', at(2, 15))).toBe(true);
    expect(isListOpen('morning', at(2, 6))).toBe(true);
  });
});

describe('calendar', () => {
  it('puts days under the right weekday', () => {
    expect(WEEKDAYS[weekdayIndex(at(2, 12))]).toBe('ponedeljek');
    const march = monthGrid(2026, 2); // begins on a Sunday
    expect(march.slice(0, 8)).toEqual([null, null, null, null, null, null, 1, 2]);
    expect(march.length % 7).toBe(0);
    expect(march.filter(d => d !== null)).toHaveLength(31);
    expect(monthGrid(2028, 1).filter(d => d !== null)).toHaveLength(29);
  });

  it('knows the seasons', () => {
    expect([[0, 5], [2, 19], [2, 20], [5, 21], [8, 23], [11, 20], [11, 21]].map(([m, d]) => seasonOf(new Date(2026, m, d))))
      .toEqual(['zima', 'zima', 'pomlad', 'poletje', 'jesen', 'jesen', 'zima']);
  });

  it('asks questions with four different answers, one of them right', () => {
    const texts = new Map<string, string>();
    let previous: string | undefined;
    for (let i = 0; i < 3000; i++) {
      const q = createCalendarQuestion(at(2, 12), previous);
      expect(q.text).not.toBe(previous);
      expect(new Set(q.options).size).toBe(4);
      expect(q.options).toContain(q.answer);
      expect(texts.get(q.text) ?? q.answer).toBe(q.answer);
      texts.set(q.text, q.answer);
      previous = q.text;
    }
    expect(texts.get('Kateri dan pride za nedeljo?')).toBe('ponedeljek');
    expect(texts.get('Kateri dan pride pred ponedeljkom?')).toBe('nedelja');
    expect(texts.get('Kateri mesec pride za decembrom?')).toBe('januar');
    expect(texts.get('Danes je ponedeljek. Kateri dan je bil včeraj?')).toBe('nedelja');
    expect(texts.get('Kateri letni čas pride za zimo?')).toBe('pomlad');
    expect(texts.get('V katerem letnem času je mesec julij?')).toBe('poletje');
  });
});
