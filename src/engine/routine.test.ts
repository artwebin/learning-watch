import { describe, expect, it } from 'vitest';
import { sameFace } from './clockMath';
import { createTask, EXACT_PHASE, FINAL_PHASE, isCorrect, isValidReview, MIXED_PHASE, PHASES, sceneTasks, SPEEDRUN_PHASE, SPOKEN_PHASE } from './gameEngine';
import { DAY_EVENTS, dayPart, eventTime, isTimeOfDay } from './routine';

const RUNS = 2000;

describe('day events', () => {
  it('uses the usual time until the parents change it or switch it off', () => {
    expect(eventTime({}, 'sleep')).toEqual({ hour: 20, minute: 0 });
    expect(eventTime({ sleep: { hour: 19, minute: 40 } }, 'sleep')).toEqual({ hour: 19, minute: 40 });
    expect(eventTime({ sleep: null }, 'sleep')).toBeNull();
  });

  it.each([[0, 'ponoči'], [7, 'zjutraj'], [11, 'dopoldne'], [12, 'popoldne'], [18, 'zvečer'], [23, 'ponoči']])('%i is %s', (hour, part) => {
    expect(dayPart(hour)).toBe(part);
  });

  it('checks times', () => {
    expect(DAY_EVENTS.every(e => isTimeOfDay(e.time))).toBe(true);
    expect(isTimeOfDay({ hour: 24, minute: 0 })).toBe(false);
    expect(isTimeOfDay({ hour: 7, minute: 60 })).toBe(false);
  });
});

describe('tasks from the day', () => {
  it('picks only events that suit the stage', () => {
    const minutes = (kind: (typeof PHASES)[number]) => sceneTasks(kind, {}).map(s => s.target.minute);
    expect(new Set(minutes(1))).toEqual(new Set([0]));
    expect(new Set(minutes(2))).toEqual(new Set([30]));
    expect(new Set(minutes(3))).toEqual(new Set([15, 45]));
    expect(sceneTasks(EXACT_PHASE, {})).toEqual([]);
    expect(sceneTasks(EXACT_PHASE, { wake: { hour: 6, minute: 52 } })).toHaveLength(1);
    expect(sceneTasks(6, {})).toEqual([]);
  });

  it('writes the evening for small children and 24 hours later on', () => {
    const night = { wake: null, breakfast: null, school: null, lunch: null, homework: null, play: null, dinner: null };
    expect(sceneTasks(1, night)).toMatchObject([{ target: { hour: 8, minute: 0 }, scene: { part: 'zvečer' } }]);
    expect(sceneTasks(5, night)).toMatchObject([{ target: { hour: 20, minute: 0 }, scene: { part: '' } }]);
    expect(sceneTasks(1, { ...night, sleep: { hour: 0, minute: 0 } })[0].target.hour).toBe(12);
  });

  it.each(PHASES)('stage kind %i stays solvable', phase => {
    let previous = createTask(phase, { routine: {} });
    let scenes = 0;
    for (let i = 0; i < RUNS; i++) {
      const task = createTask(phase, { routine: {}, previous });
      expect(sameFace(task.start, task.target)).toBe(false);
      expect(isCorrect(task, task.target)).toBe(true);
      expect(isValidReview({ kind: task.kind, ...task.target })).toBe(true);
      expect(task.kind === previous.kind && sameFace(task.target, previous.target)).toBe(false);
      if (task.scene) {
        scenes++;
        expect(task.mode).toBe('set');
      }
      previous = task;
    }
    const expectsScenes = [1, 2, 3, 4, 5, SPOKEN_PHASE, MIXED_PHASE, FINAL_PHASE].includes(phase);
    expect(scenes > 0).toBe(expectsScenes);
    if (phase === SPEEDRUN_PHASE) expect(scenes).toBe(0);
  });

  it('works when everything is switched off', () => {
    const off = Object.fromEntries(DAY_EVENTS.map(e => [e.id, null]));
    for (let i = 0; i < 200; i++) expect(createTask(1, { routine: off }).scene).toBeNull();
  });
});
