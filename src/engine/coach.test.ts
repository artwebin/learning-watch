import { describe, expect, it } from 'vitest';
import { sameFace, type Time } from './clockMath';
import { diagnose, handHint, handsDone, helpGuide, lessonGuide, type Guide } from './coach';
import {
  BACKWARD_PHASE, createTask, DAY_PART_PHASE, DURATION_PHASE, EXACT_PHASE, isCorrect, MIRROR_PHASE, PHASES, REPAIR_PHASE, SPEEDRUN_PHASE,
  SPOKEN_PHASE, TWO_STEP_PHASE, WORDS_PHASE, type Phase, type Task,
} from './gameEngine';

/** Does exactly what each step asks and returns where the clock ends up. */
const follow = ({ steps }: Guide, now: Time): Time => {
  let time = now;
  for (const { say, hint, action, time: start } of steps) {
    expect(say).not.toMatch(/undefined|NaN/);
    if (start) time = start;
    if (handsDone(action, time)) continue;
    switch (action.type) {
      case 'choose':
        expect(new Set(action.options).size).toBe(action.options.length);
        expect(action.options).toContain(action.answer);
        expect(hint).toBeTruthy();
        break;
      case 'pick':
        expect(action.number).toBeGreaterThanOrEqual(1);
        expect(action.number).toBeLessThanOrEqual(12);
        expect(hint).toBeTruthy();
        break;
      case 'minute':
        expect(handHint(action, time)).not.toMatch(/undefined|NaN/);
        time = { ...time, minute: action.minute };
        break;
      case 'hour':
        // The hour hand alone must be enough: minutes were settled before
        expect(time.minute).toBe(action.time.minute);
        time = { hour: action.time.hour % 12 || 12, minute: time.minute };
        break;
      case 'advance': {
        const total = action.start.hour * 60 + action.start.minute + action.minutes;
        time = { hour: Math.floor(total / 60) % 12 || 12, minute: total % 60 };
        break;
      }
    }
    if (action.type !== 'choose' && action.type !== 'pick' && action.type !== 'look') {
      expect(handsDone(action, time)).toBe(true);
    }
  }
  return time;
};

const taskFor = (kind: Phase, mode: Task['mode'], target: Time, more: Partial<Task> = {}): Task => ({
  kind, mode, target, start: { hour: 12, minute: 0 }, options: [], story: '', elapsed: null, scene: null, isReview: false, ...more,
});

describe('help', () => {
  const kinds = PHASES.filter(p => p !== SPEEDRUN_PHASE);

  it.each(kinds)('leads to the right answer in phase %i from any position', phase => {
    for (let i = 0; i < 400; i++) {
      const task = createTask(phase);
      const now = { hour: 1 + (i % 12), minute: (i * 7) % 60 };
      const guide = helpGuide(task, task.mode === 'set' ? now : task.target);
      expect(guide.steps.length).toBeGreaterThan(0);
      const end = follow(guide, task.mode === 'set' ? now : task.target);
      if (phase === DURATION_PHASE) {
        const chosen = guide.steps.at(-1)!.action;
        if (chosen.type === 'choose') {
          expect(task.options.find(o => o.label === chosen.answer)?.time).toEqual(task.target);
        }
      }
      if (task.mode === 'set') expect(isCorrect(task, end)).toBe(true);
      else expect(sameFace(end, task.target)).toBe(true);
    }
  });

  it('keeps what the child already has right', () => {
    const task = taskFor(4, 'set', { hour: 3, minute: 40 });
    expect(helpGuide(task, { hour: 8, minute: 40 }).steps.map(s => s.action.type)).toEqual(['hour']);
    const steps = helpGuide(task, { hour: 3, minute: 10 }).steps;
    expect(steps.map(s => s.action.type)).toEqual(['minute', 'hour']);
    expect(handsDone(steps[1].action, { hour: 3, minute: 40 })).toBe(true); // so it gets skipped
  });

  it('counts to the nearest five before the exact minute', () => {
    const task = taskFor(EXACT_PHASE, 'set', { hour: 12, minute: 33 });
    const minutes = (now: Time) =>
      helpGuide(task, now).steps.flatMap(s => (s.action.type === 'minute' ? [s.action.minute] : []));
    expect(minutes({ hour: 12, minute: 0 })).toEqual([30, 33]);
    expect(minutes({ hour: 12, minute: 31 })).toEqual([33]);
  });
});

describe('diagnose', () => {
  const words = taskFor(SPOKEN_PHASE, 'set', { hour: 3, minute: 30 });

  it.each([
    ['swapped hands', taskFor(4, 'set', { hour: 4, minute: 10 }), { hour: 2, minute: 20 }, /zamenjala/],
    ['half past the named hour', words, { hour: 4, minute: 30 }, /4 šele prihaja/],
    ['wrong hour', taskFor(4, 'set', { hour: 4, minute: 10 }), { hour: 9, minute: 10 }, /Zeleni kazalec je odličen/],
    ['wrong minutes', taskFor(6, 'choose', { hour: 16, minute: 10 }), { hour: 16, minute: 15 }, /preštej minute/],
    ['start instead of end', taskFor(7, 'set', { hour: 10, minute: 0 }, { elapsed: { start: { hour: 9, minute: 15 }, minutes: 45 } }), { hour: 9, minute: 15 }, /začetek.*45 minut/],
    ['too long', taskFor(DURATION_PHASE, 'choose', { hour: 15, minute: 10 }, { elapsed: { start: { hour: 14, minute: 40 }, minutes: 30 } }), { hour: 15, minute: 50 }, /manj kot 1 ura in 10 minut.*do 15:10/],
    ['too short', taskFor(DURATION_PHASE, 'choose', { hour: 15, minute: 10 }, { elapsed: { start: { hour: 14, minute: 40 }, minutes: 30 } }), { hour: 15, minute: 0 }, /več kot 20 minut/],
    ['a slow clock turned back', taskFor(REPAIR_PHASE, 'set', { hour: 4, minute: 10 }, { start: { hour: 4, minute: 0 }, elapsed: { start: { hour: 4, minute: 0 }, minutes: 10 } }), { hour: 3, minute: 50 }, /prepočasna.*drugo smer/],
    ['only one of two steps', taskFor(TWO_STEP_PHASE, 'set', { hour: 10, minute: 0 }, { elapsed: { start: { hour: 9, minute: 10 }, minutes: 50, parts: [30, 20] } }), { hour: 9, minute: 40 }, /en del/],
    ['forgotten evening', taskFor(DAY_PART_PHASE, 'choose', { hour: 19, minute: 10 }), { hour: 7, minute: 10 }, /zvečer.*prištejemo 12/],
    ['fooled by the mirror', taskFor(MIRROR_PHASE, 'choose', { hour: 3, minute: 20 }), { hour: 8, minute: 40 }, /ogledalo/],
    ['before instead of after', taskFor(WORDS_PHASE, 'set', { hour: 3, minute: 25 }), { hour: 3, minute: 35 }, /»Do«/],
    ['forward instead of back', taskFor(BACKWARD_PHASE, 'set', { hour: 12, minute: 40 }, { elapsed: { start: { hour: 12, minute: 40 }, minutes: 30 } }), { hour: 1, minute: 40 }, /nazaj!/],
  ])('recognises %s', (_, task, answer, expected) => {
    expect(diagnose(task, answer)).toMatch(expected);
  });
});

describe('hints', () => {
  it('say which way to turn', () => {
    const action = { type: 'advance', start: { hour: 11, minute: 45 }, minutes: 30 } as const;
    expect(handHint(action, { hour: 11, minute: 30 })).toMatch(/drugo smer/);
    expect(handHint(action, { hour: 12, minute: 0 })).toMatch(/15 minut.*naprej/);
    expect(handHint(action, { hour: 12, minute: 30 })).toMatch(/45 minut.*nazaj/);
    const back = { type: 'advance', start: { hour: 13, minute: 10 }, minutes: -30 } as const;
    expect(handHint(back, { hour: 1, minute: 20 })).toMatch(/drugo smer/);
    expect(handHint(back, { hour: 12, minute: 50 })).toMatch(/20 minut nazaj.*še malo nazaj/);
    expect(handHint(back, { hour: 12, minute: 30 })).toMatch(/40 minut nazaj.*naprej/);
    const until = { type: 'advance', start: { hour: 12, minute: 40 }, minutes: 20, untilTime: true } as const;
    expect(handHint(until, { hour: 12, minute: 50 })).toBe('Zdaj je 12:50. Vrti še malo naprej, do 13:00.');
    expect(handHint({ type: 'minute', minute: 20 }, { hour: 1, minute: 22 })).toBe('Zdaj kaže 22 minut. Zapelji ga še malo nazaj, do 20.');
  });
});

describe('lessons', () => {
  it.each(PHASES.filter(p => p !== SPEEDRUN_PHASE))('phase %i has one that can be finished', phase => {
    const guide = lessonGuide(phase)!;
    expect(guide.steps[0].time).toBeDefined();
    follow(guide, { hour: 12, minute: 0 });
  });
});
