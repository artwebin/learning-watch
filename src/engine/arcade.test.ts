import { describe, expect, it } from 'vitest';
import {
  arcadeKinds, bakedAt, bakingRequest, createBaking, createBalloonTask, createRepair, createTrainTask, isGameOpen, memoryStars, recordArcadeAnswer, repairRequest, trainHint, trainRequest, type Baking, type BalloonTask, type Repair, type TrainTask,
} from './arcade';
import { addMinutes, sameFace } from './clockMath';
import { isValidReview, type Phase } from './gameEngine';
import { advanceMission, MISSION_STARS, MISSIONS, missionOn } from './mission';
import { newProgress, type Progress } from './progress';
import { newReward } from './rewards';

const at = (maxUnlockedPhase: Phase, rest: Partial<Progress> = {}): Progress =>
  ({ ...newProgress(), maxUnlockedPhase, currentPhase: maxUnlockedPhase, ...rest });
const ALL = at(9, { phaseWins: { 12: 5 } });
const TODAY = '2026-12-24';

describe('what the games ask', () => {
  it('opens a game only after the child has learned enough for it', () => {
    expect([1, 2, 3, 9].map(p => isGameOpen('balloons', at(p as Phase)))).toEqual([false, true, true, true]);
    expect([1, 2, 3, 9].map(p => isGameOpen('workshop', at(p as Phase)))).toEqual([false, false, true, true]);
  });

  it('never asks a stage that was not introduced yet', () => {
    expect(arcadeKinds(at(2))).toEqual([1]);
    expect(arcadeKinds(at(2, { lessons: [2] }))).toEqual([1, 2]);
    expect(arcadeKinds(ALL)).toEqual([10, 4, 11, 5, 6]);
  });

  it('comes back to mistakes and to weak kinds', () => {
    const review = { kind: 2 as Phase, hour: 7, minute: 30 };
    const progress = at(9, { review: [review], recent: { 3: [false, false, false, false, false] } });
    const tasks = Array.from({ length: 400 }, () => createBalloonTask(progress).task);
    expect(tasks.filter(t => t.kind === 2).length).toBeGreaterThan(80);
    expect(tasks.filter(t => t.kind === 3).length).toBeGreaterThan(40);
  });
});

describe('balloons', () => {
  it.each([2, 3, 10, 4, 11, 5, 6, 9] as Phase[])('has four different clocks with one right, up to stage %i', phase => {
    const progress = at(phase, { lessons: [phase] });
    let previous: BalloonTask | undefined;
    for (let i = 0; i < 500; i++) {
      const next: BalloonTask = createBalloonTask(progress, previous);
      expect(next.clocks).toHaveLength(4);
      expect(next.clocks.filter(c => sameFace(c, next.task.target))).toHaveLength(1);
      for (const [a, b] of next.clocks.flatMap((c, n) => next.clocks.slice(n + 1).map(d => [c, d]))) expect(sameFace(a, b)).toBe(false);
      for (const { hour, minute } of next.clocks) expect(Number.isInteger(hour) && Number.isInteger(minute)).toBe(true);
      if (previous) expect(sameFace(previous.task.target, next.task.target)).toBe(false);
      previous = next;
    }
  });
});

describe('workshop', () => {
  it('always brings a clock that is not right yet and can be repaired', () => {
    const faults = new Set<string>();
    let previous: Repair | undefined;
    for (let i = 0; i < 3000; i++) {
      const repair: Repair = createRepair(ALL, previous);
      const { task, missing, drift, fault } = repair;
      faults.add(`${fault} ${missing}`);
      expect(sameFace(task.start, task.target)).toBe(false);
      if (missing === 'hour') expect(task.start.minute).toBe(task.target.minute);
      if (missing === 'minute') expect(task.start.hour).toBe(task.target.hour % 12 || 12);
      if (drift) expect(sameFace(addMinutes(task.start, drift), task.target)).toBe(true);
      if (repair.saved) expect(isValidReview({ kind: task.kind, ...task.target })).toBe(true);
      previous = repair;
    }
    expect([...faults].sort()).toEqual(['drift null', 'missing hour', 'missing minute', 'wrong null']);
  });

  it('brings late clocks only to those who know duration', () => {
    for (let i = 0; i < 300; i++) expect(createRepair(at(12)).fault).not.toBe('drift');
  });

  it('says how late or early the clock is', () => {
    const repair = { ...createRepair(ALL), fault: 'drift' as const };
    expect(repairRequest({ ...repair, drift: 10 })).toContain('zaostaja 10 minut');
    expect(repairRequest({ ...repair, drift: -5 })).toContain('prehiteva 5 minut');
  });
});

describe('railway', () => {
  it('has the train of the passenger on the board and a clock that is not right yet', () => {
    let previous: TrainTask | undefined;
    let late = 0;
    for (let i = 0; i < 2000; i++) {
      const train: TrainTask = createTrainTask(ALL, previous);
      const { board, station, delay, task } = train;
      expect([5, 10]).toContain(task.kind);
      expect(new Set(board.map(d => d.station)).size).toBe(3);
      expect(new Set(board.map(d => d.label)).size).toBe(3);
      const own = board.find(d => d.station === station)!;
      expect(sameFace(addMinutes(own.time, delay), task.target)).toBe(true);
      expect(sameFace(task.start, task.target)).toBe(false);
      // Any other train on the board is a wrong answer
      for (const d of board) if (d !== own) expect(sameFace(d.time, task.target)).toBe(false);
      if (delay) {
        late++;
        expect(train.saved).toBeNull();
        expect(trainHint(train, own.time)).toContain('brez zamude');
      }
      expect(trainHint(train, board.find(d => d !== own)!.time)).toContain('Poišči vrstico');
      previous = train;
    }
    expect(late).toBeGreaterThan(300);
  });

  it('has no late trains before duration is learned', () => {
    for (let i = 0; i < 200; i++) expect(trainRequest(createTrainTask(at(6)))).not.toContain('zamuja');
  });
});

describe('bakery', () => {
  it('counts on and back within one day, and knows what comes out of the oven', () => {
    let previous: Baking | undefined;
    const kinds = new Set<Phase>();
    for (let i = 0; i < 2000; i++) {
      const baking: Baking = createBaking(ALL, previous);
      const { task, known, minutes, pastry } = baking;
      kinds.add(task.kind);
      const way = task.kind === 13 ? -1 : 1;
      expect(addMinutes(known, way * minutes)).toEqual(task.target);
      expect(known.hour).toBeGreaterThanOrEqual(7);
      expect(known.hour).toBeLessThanOrEqual(19);
      expect(sameFace(task.start, task.target)).toBe(false);
      expect(bakedAt(baking, task.target)).toBe('golden');
      expect(bakedAt(baking, known)).toBe('pale');
      expect(bakedAt(baking, addMinutes(task.target, way * 5))).toBe('burnt');
      expect(bakingRequest(baking)).toContain(`${minutes} minut`);
      if (previous) expect(previous.pastry).not.toBe(pastry);
      previous = baking;
    }
    expect([...kinds].sort()).toEqual([13, 7]);
  });

  it('counts only on until counting back is learned', () => {
    for (let i = 0; i < 200; i++) expect(createBaking(at(12)).task.kind).toBe(7);
  });

  it('saves only mistakes that the word problems could ask again', () => {
    const baking = createBaking(ALL);
    const odd = { ...baking.task, kind: 7 as Phase, target: { hour: 14, minute: 20 } };
    const even = { ...odd, target: { hour: 14, minute: 30 } };
    expect(recordArcadeAnswer(ALL, odd, false, TODAY).review).toHaveLength(0);
    expect(recordArcadeAnswer(ALL, odd, false, TODAY).recent[7]).toEqual([false]);
    expect(recordArcadeAnswer(ALL, even, false, TODAY).review).toHaveLength(1);
  });
});

describe('stars', () => {
  const { task } = createBalloonTask(ALL);

  it('gives one for a right first answer and takes none for a wrong one', () => {
    const right = recordArcadeAnswer(ALL, task, true, TODAY);
    expect(right.score).toBe(1);
    expect(right.days[TODAY]).toBe(1);
    expect(right.recent[task.kind]).toEqual([true]);
    expect(right.phaseWins).toEqual(ALL.phaseWins); // the stages are finished on the map only

    const wrong = recordArcadeAnswer(right, task, false, TODAY);
    expect(wrong.score).toBe(1);
    expect(wrong.review).toHaveLength(1);
    expect(recordArcadeAnswer(wrong, task, true, TODAY).review).toHaveLength(0);
  });

  it('gives more for fewer moves in pairs', () => {
    expect([6, 10, 11, 14, 15, 40].map(memoryStars)).toEqual([3, 3, 2, 2, 1, 1]);
  });
});

describe('task of the day', () => {
  const days = ['2026-12-24', '2026-12-25', '2026-12-26', '2026-12-27', '2026-12-28', '2026-12-29', '2026-12-30'];

  it('is different every day and only from open games', () => {
    expect(new Set(days.map(d => missionOn(ALL, d).id)).size).toBe(7);
    for (const day of days) expect(['memory', 'day', 'tasks']).toContain(missionOn(newProgress(), day).id);
  });

  it('gives its stars once and counts only its own game', () => {
    const { id } = missionOn(ALL, TODAY);
    const other = id === 'memory' ? 'day' : 'memory';
    expect(advanceMission(ALL, other, TODAY)).toBe(ALL);

    let progress = ALL;
    for (let i = 0; i < MISSIONS[id].goal; i++) {
      expect(progress.score).toBe(0);
      progress = advanceMission(progress, id, TODAY);
    }
    expect(progress.score).toBe(MISSION_STARS);
    expect(newReward(ALL, progress, 'x', TODAY)?.mission).toBe(true);
    expect(newReward(progress, progress, 'x', TODAY)).toBeNull();
    expect(advanceMission(progress, id, TODAY)).toBe(progress);
    expect(missionOn(progress, '2026-12-25').done).toBe(false);
  });

  it('stays the same when a new game opens during the day', () => {
    const day = days.find(d => missionOn(newProgress(), d).id === 'tasks')!;
    const begun = advanceMission(newProgress(), 'tasks', day);
    expect(missionOn({ ...begun, maxUnlockedPhase: 9 }, day)).toEqual({ day, id: 'tasks', count: 1, done: false });
  });
});
