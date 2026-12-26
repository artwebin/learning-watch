import { describe, expect, it } from 'vitest';
import { addMinutes, faceTime, mirrorTime, sameFace } from './clockMath';
import {
  BACKWARD_PHASE, createTask, DURATION_PHASE, EXACT_PHASE, formatDigital, formatTime, generateDigitalOptions, generateSpokenOptions,
  generateTimeForPhase, isCorrect, isUnlocked, isValidReview, MIXED_PHASE, PHASES, SPEEDRUN_PHASE, SPOKEN_PHASE,
  DAY_PART_PHASE, FINAL_PHASE, FIRST_JOURNEY, isSlowClock, MIRROR_PHASE, REPAIR_PHASE, ROMAN_PHASE, stageNumber, TWO_STEP_PHASE, WORDS_PHASE, type Phase,
} from './gameEngine';
import { applyWin, clearMistake, finishSpeedrun, isPhaseFinished, MAX_REVIEW, newProgress, recordMistake } from './progress';
import { durationText, spokenTime } from './slovenianTime';

const RUNS = 3000;

describe('tasks', () => {
  it.each(PHASES)('phase %i never begins already solved', phase => {
    for (let i = 0; i < RUNS; i++) {
      const task = createTask(phase);
      expect(sameFace(task.start, task.target)).toBe(false);
      expect(isCorrect(task, task.target)).toBe(true);
    }
  });

  it('still asks for 3:00 on phase 1', () => {
    const hours = new Set(Array.from({ length: RUNS }, () => createTask(1).target.hour));
    expect(hours.size).toBe(12);
  });
});

describe.each([
  ['digital', 6 as Phase, generateDigitalOptions],
  ['spoken', SPOKEN_PHASE, generateSpokenOptions],
] as const)('%s multiple choice', (_, kind, generate) => {
  const samples = Array.from({ length: RUNS }, () => {
    const correct = generateTimeForPhase(kind);
    return { correct, options: generate(correct) };
  });

  it('offers four different faces, all of them valid times', () => {
    for (const { correct, options } of samples) {
      expect(options).toContainEqual(correct);
      for (const [i, a] of options.entries()) {
        expect(a.hour).toBeGreaterThanOrEqual(1);
        expect(a.hour).toBeLessThanOrEqual(23);
        expect(a.minute % 5).toBe(0);
        for (const b of options.slice(i + 1)) expect(sameFace(a, b)).toBe(false);
      }
    }
  });

  it('does not reveal the answer by how often an hour or a minute appears', () => {
    for (const { options } of samples) {
      for (const key of ['hour', 'minute'] as const) {
        const values = options.map(o => o[key]).sort((a, b) => a - b);
        expect(values[0]).toBe(values[1]);
        expect(values[2]).toBe(values[3]);
        expect(values[1]).not.toBe(values[2]);
      }
    }
  });
});

describe('progress', () => {
  const win = (times: number, from = newProgress()) =>
    Array.from({ length: times }).reduce<typeof from>(p => applyWin(p), from);

  it('unlocks the next phase after enough correct answers', () => {
    expect(win(4).maxUnlockedPhase).toBe(1);
    expect(win(5)).toMatchObject({ maxUnlockedPhase: 2, currentPhase: 2, score: 5 });
  });

  it('leads through all phases in order', () => {
    let p = newProgress();
    const visited = [p.currentPhase];
    for (let i = 0; i < 300; i++) {
      p = p.currentPhase === SPEEDRUN_PHASE ? { ...finishSpeedrun(p, 3), currentPhase: ROMAN_PHASE } : applyWin(p);
      if (p.currentPhase !== visited.at(-1)) visited.push(p.currentPhase);
    }
    expect(visited).toEqual(PHASES);
    expect(finishSpeedrun({ ...newProgress(), maxUnlockedPhase: SPEEDRUN_PHASE }, 0).maxUnlockedPhase).toBe(SPEEDRUN_PHASE);
  });

  it('opens the new phases to children who are already past them', () => {
    expect(isUnlocked(SPOKEN_PHASE, 4)).toBe(true);
    expect(isUnlocked(EXACT_PHASE, 4)).toBe(false);
    expect(isUnlocked(EXACT_PHASE, 9)).toBe(true);
    expect(isPhaseFinished({ ...newProgress(), maxUnlockedPhase: 9 }, SPOKEN_PHASE)).toBe(false);
    expect(stageNumber(5)).toBe(7);
    expect(isUnlocked(BACKWARD_PHASE, 7)).toBe(false);
    expect(isUnlocked(BACKWARD_PHASE, MIXED_PHASE)).toBe(true);
  });

  it('needs ten on phase 5', () => {
    const at5 = { ...newProgress(), maxUnlockedPhase: 5, currentPhase: 5 } as const;
    expect(win(9, at5).maxUnlockedPhase).toBe(5);
    expect(win(10, at5).maxUnlockedPhase).toBe(6);
  });

  it('does not unlock anything when practising a lower phase', () => {
    const p = win(20, { ...newProgress(), maxUnlockedPhase: 4, currentPhase: 2 });
    expect(p).toMatchObject({ maxUnlockedPhase: 4, currentPhase: 2, score: 20 });
  });
});

describe('coming back to mistakes', () => {
  const task = { ...createTask(2), target: { hour: 4, minute: 30 } };
  const withMistake = recordMistake(newProgress(), task);

  it('remembers a mistake once and forgets it when solved', () => {
    expect(withMistake.review).toEqual([{ kind: 2, hour: 4, minute: 30 }]);
    expect(recordMistake(withMistake, task).review).toHaveLength(1);
    expect(clearMistake(withMistake, task).review).toEqual([]);
  });

  it('keeps only the most recent ones', () => {
    let p = newProgress();
    for (let m = 0; m < 40; m++) p = recordMistake(p, { ...task, kind: EXACT_PHASE, target: { hour: 4, minute: m } });
    expect(p.review).toHaveLength(MAX_REVIEW);
    expect(p.review.at(-1)?.minute).toBe(39);
  });

  const share = (phase: Phase, previous?: typeof task) =>
    Array.from({ length: RUNS }, () => createTask(phase, { review: withMistake.review, previous }))
      .filter(t => t.isReview).length / RUNS;

  it('asks a missed task again, but not right away and not elsewhere', () => {
    expect(share(2)).toBeGreaterThan(0.3);
    expect(share(MIXED_PHASE)).toBeGreaterThan(0.3);
    expect(share(2, task)).toBe(0);
    expect(share(3)).toBe(0);
    expect(share(SPEEDRUN_PHASE)).toBe(0);
  });

  it('never repeats the same task twice in a row', () => {
    let previous = createTask(1);
    for (let i = 0; i < RUNS; i++) {
      const next = createTask(1, { previous });
      expect(next.target).not.toEqual(previous.target);
      previous = next;
    }
  });

  it('can rebuild every task it could have remembered', () => {
    for (const phase of PHASES) {
      for (let i = 0; i < 500; i++) {
        const { kind, target } = createTask(phase);
        expect(isValidReview({ kind, ...target })).toBe(true);
      }
    }
    expect(isValidReview({ kind: 8, hour: 4, minute: 0 })).toBe(false);
    expect(isValidReview({ kind: 6, hour: 4, minute: 7 })).toBe(false);
    expect(isValidReview({ kind: 1, hour: 99, minute: 0 })).toBe(false);
  });
});

describe('new exercises', () => {
  it('asks the spoken phase both ways, with matching labels', () => {
    const tasks = Array.from({ length: RUNS }, () => createTask(SPOKEN_PHASE));
    expect(new Set(tasks.map(t => t.mode)).size).toBe(2);
    for (const t of tasks) {
      expect(new Set(t.options.map(o => o.label)).size).toBe(t.options.length);
      for (const o of t.options) expect(o.label).toBe(spokenTime(o.time));
    }
  });

  it('asks for minutes between the numbers on the exact phase', () => {
    for (let i = 0; i < RUNS; i++) expect(createTask(EXACT_PHASE).target.minute % 5).not.toBe(0);
  });

  it('tells stories whose answer is start plus duration', () => {
    for (let i = 0; i < RUNS; i++) {
      const { story, target } = createTask(7);
      const [, h, m] = story.match(/(\d+):(\d+)/)!;
      const duration = Number(story.match(/(\d+) minut/)![1]);
      expect(Number(h) * 60 + Number(m) + duration).toBe(target.hour * 60 + target.minute);
    }
  });
});

describe('how long and how early', () => {
  const samples = (phase: Phase) => Array.from({ length: RUNS }, () => createTask(phase));
  const times = (story: string) =>
    [...story.matchAll(/(\d+):(\d+)/g)].map(([, h, m]) => Number(h) * 60 + Number(m));

  it('asks for the time between the two times in the story', () => {
    for (const { story, options, target, start, elapsed } of samples(DURATION_PHASE)) {
      const [from, to] = times(story);
      expect(to - from).toBe(elapsed!.minutes);
      expect(sameFace(start, elapsed!.start)).toBe(true);
      expect(options).toHaveLength(4);
      expect(new Set(options.map(o => o.label)).size).toBe(4);
      const right = options.filter(o => o.time.hour === target.hour && o.time.minute === target.minute);
      expect(right.map(o => o.label)).toEqual([durationText(to - from)]);
    }
  });

  it('does not give the answer away by its place among the durations', () => {
    const places = [0, 0, 0, 0];
    for (const { options, elapsed } of samples(DURATION_PHASE)) {
      const { start, minutes } = elapsed!;
      const longer = options.filter(o => o.time.hour * 60 + o.time.minute > start.hour * 60 + start.minute + minutes);
      places[longer.length]++;
    }
    for (const count of places) expect(count).toBeLessThan(RUNS * 0.55);
  });

  it('counts back from the time in the story', () => {
    for (const { story, target, mode, elapsed } of samples(BACKWARD_PHASE)) {
      expect(mode).toBe('set');
      const [end] = times(story);
      const minutes = Number(story.match(/(\d+) minut/)![1]);
      expect(target.hour * 60 + target.minute).toBe(end - minutes);
      expect(formatTime(addMinutes(elapsed!.start, minutes))).toBe(formatTime(addMinutes({ hour: 0, minute: 0 }, end)));
    }
  });
});

describe('stages after the speedrun', () => {
  const samples = (phase: Phase) => Array.from({ length: RUNS }, () => createTask(phase));

  it('are twenty in all, and the earlier mixed stages ask only what was learned before', () => {
    expect(PHASES).toHaveLength(20);
    for (const phase of [MIXED_PHASE, SPEEDRUN_PHASE]) {
      expect(samples(phase).every(t => FIRST_JOURNEY.includes(t.kind))).toBe(true);
    }
    expect(new Set(samples(FINAL_PHASE).map(t => t.kind)).size).toBe(14);
  });

  it.each([ROMAN_PHASE, WORDS_PHASE, DAY_PART_PHASE, MIRROR_PHASE])('offers four different answers with one right on stage %i', phase => {
    for (const task of samples(phase).filter(t => t.mode === 'choose')) {
      expect(new Set(task.options.map(o => o.label)).size).toBe(4);
      expect(task.options.filter(o => isCorrect(task, o.time))).toHaveLength(1);
    }
  });

  it('says the part of the day that decides between the two right faces', () => {
    for (const { story, target, options } of samples(DAY_PART_PHASE)) {
      expect(options.filter(o => sameFace(o.time, target))).toHaveLength(2);
      const morning = /zjutraj|dopoldne/.test(story) || (/ponoči/.test(story) && target.hour < 4);
      expect(target.hour < 12).toBe(morning);
    }
  });

  it('offers what the mirror seems to show', () => {
    expect(mirrorTime({ hour: 3, minute: 20 })).toEqual({ hour: 8, minute: 40 });
    for (const { target, options } of samples(MIRROR_PHASE)) {
      expect(options.some(o => sameFace(o.time, mirrorTime(target)))).toBe(true);
    }
  });

  it('shows a clock that is wrong by as much as the story says', () => {
    for (const task of samples(REPAIR_PHASE)) {
      const minutes = Number(task.story.match(/(\d+) minut/)![1]);
      const isSlow = task.story.includes('zaostaja');
      expect(isSlowClock(task)).toBe(isSlow);
      expect(task.start).toEqual(faceTime(addMinutes(task.target, isSlow ? -minutes : minutes)));
    }
  });

  it('adds both parts of the story in two steps', () => {
    for (const { story, target } of samples(TWO_STEP_PHASE)) {
      const [, h, m] = story.match(/(\d+):(\d+)/)!;
      const parts = [...story.matchAll(/(\d+) minut/g)].map(([, n]) => Number(n));
      expect(parts).toHaveLength(2);
      expect(Number(h) * 60 + Number(m) + parts[0] + parts[1]).toBe(target.hour * 60 + target.minute);
    }
  });
});

it('formats times', () => {
  expect(formatTime({ hour: 7, minute: 5 })).toBe('7:05');
  expect(formatDigital({ hour: 7, minute: 5 })).toBe('07:05');
});
