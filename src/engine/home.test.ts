import { afterEach, describe, expect, it, vi } from 'vitest';
import { addMinutes, sameFace, toFaceMinutes } from './clockMath';
import { BACKWARD_PHASE, FIRST_JOURNEY, isValidReview, PHASES, SPEEDRUN_PHASE, WINS_TO_UNLOCK } from './gameEngine';
import {
  BEDS, isProduce, PLANTS, PLOT_BEDS, alarmHint, bloomHint, bloomRequest, buyItem, createAlarm, createBloomTask, PLANT_IDS, growth, HOME_ITEMS, isHomeOpen, itemsIn,
  pickFlower, ROOMS, setAlarm, solveBloom, sowSeed, tikaNow, toggleItem, wallet,
} from './home';
import { ownedGear } from './outfit';
import { newProgress, type Progress } from './progress';
import { newReward } from './rewards';

const withStars = (score: number): Progress => ({ ...newProgress(), score });
const item = (id: string) => HOME_ITEMS.find(i => i.id === id)!;
const at = (hour: number, minute = 0) => new Date(2026, 2, 10, hour, minute);
const today = '2026-03-10';

afterEach(() => vi.restoreAllMocks());

describe('opening the house', () => {
  const almost: Progress = {
    ...newProgress(), phaseWins: Object.fromEntries(PHASES.filter(p => p !== SPEEDRUN_PHASE).map(p => [p, WINS_TO_UNLOCK[p]])),
  };
  it('does not wait for the stages after the speedrun', () => {
    const wins = Object.fromEntries(FIRST_JOURNEY.map(p => [p, WINS_TO_UNLOCK[p]]));
    expect(isHomeOpen({ ...newProgress(), phaseWins: wins, speedrunHighscore: 1, maxUnlockedPhase: 14 })).toBe(true);
  });

  it('waits for all stages and is celebrated once', () => {
    const all = { ...almost, speedrunHighscore: 1 };
    expect(isHomeOpen(almost)).toBe(false);
    expect(isHomeOpen(all)).toBe(true);
    expect(newReward(almost, all, 'a', today)?.home).toBe(true);
    expect(newReward(all, { ...all, speedrunHighscore: 9 }, 'a', today)).toBeNull();
  });
});

describe('buying', () => {
  it('has 40 different things, cheapest first in every room', () => {
    expect(new Set(HOME_ITEMS.map(i => i.id)).size).toBe(40);
    for (const room of ROOMS) {
      const prices = itemsIn(room).map(i => i.price);
      expect(prices).toEqual([...prices].sort((a, b) => a - b));
    }
  });

  it('takes stars from the wallet only, never the collected ones or the clothes', () => {
    const before = withStars(97);
    const after = buyItem(before, item('fireplace'));
    expect(wallet(after)).toBe(37);
    expect(after.score).toBe(97);
    expect(ownedGear(after)).toEqual(ownedGear(before));
    expect(after.home).toMatchObject({ owned: ['fireplace'], shown: ['fireplace'] });
  });

  it('refuses what is too expensive or already bought', () => {
    const poor = withStars(59);
    expect(buyItem(poor, item('fireplace'))).toBe(poor);
    const owner = buyItem(withStars(97), item('plant'));
    expect(buyItem(owner, item('plant'))).toBe(owner);
  });

  it('keeps one thing per spot, and puts things away and back', () => {
    let p = buyItem(buyItem(withStars(97), item('sofa-red')), item('sofa-cloud'));
    expect(p.home.shown).toEqual(['sofa-cloud']);
    p = toggleItem(p, item('sofa-red'));
    expect(p.home.shown).toEqual(['sofa-red']);
    p = toggleItem(p, item('sofa-red'));
    expect(p.home.shown).toEqual([]);
    expect(p.home.owned).toHaveLength(2);
    expect(toggleItem(p, item('cat'))).toBe(p);
  });
});

describe('the garden', () => {
  const sown = sowSeed(withStars(10), 2, 'rose', at(17, 22).getTime());
  const plant = sown.home.beds[2]!;

  it('sows for three stars, counted from the last five minutes', () => {
    expect(wallet(sown)).toBe(7);
    expect(plant.sownAt).toBe(at(17, 20).getTime());
    expect(plant.bloomsAt).toBe(at(19, 20).getTime());
    expect(sowSeed(sown, 2, 'daisy', at(18).getTime())).toBe(sown);
    const poor = withStars(2);
    expect(sowSeed(poor, 0, 'daisy', at(18).getTime())).toBe(poor);
  });

  it('grows with real time, never withers and goes to the vase', () => {
    expect(growth(plant, at(17, 30).getTime())).toBe('sprout');
    expect(growth(plant, at(18, 30).getTime())).toBe('bud');
    expect(growth(plant, at(19, 20).getTime())).toBe('bloom');
    expect(growth(plant, new Date(2027, 1, 1).getTime())).toBe('bloom');
    expect(pickFlower(sown, 2, at(19).getTime())).toBe(sown);
    const picked = pickFlower(sown, 2, at(20).getTime());
    expect(picked.home.beds[2]).toBeNull();
    expect(picked.home.picked).toEqual({ rose: 1 });
  });

  it('asks when the flower blooms', () => {
    const task = createBloomTask(plant);
    expect(bloomRequest(task)).toBe('Posejano ob 17:20. Vrtnica zacveti čez 2 uri. Kdaj bo to?');
    expect(task.task.target).toEqual({ hour: 19, minute: 20 });
    expect(bloomHint(task, { hour: 5, minute: 20 })).toContain('Takrat je bilo posejano');
    expect(bloomHint(task, { hour: 6, minute: 20 })).toContain('za 2 uri naprej');
    expect(solveBloom(sown, 2).home.beds[2]?.solved).toBe(true);
  });

  it('writes the durations in the right case', () => {
    const texts = PLANT_IDS.map(flower => bloomRequest(createBloomTask({ flower, sownAt: at(9).getTime(), bloomsAt: at(9, PLANTS[flower].minutes).getTime(), solved: false })));
    expect(texts.map(t => /čez (.*?)\./.exec(t)![1])).toEqual([
      '20 minut', '30 minut', '45 minut', '1 uro', '1 uro in 15 minut', '1 uro in 30 minut', '1 uro in 45 minut', '2 uri', '3 ure', '4 ure',
      '15 minut', '25 minut', '40 minut', '50 minut', '1 uro in 20 minut', '1 uro in 40 minut', '2 uri in 15 minut', '2 uri in 30 minut',
      '3 ure in 30 minut', '4 ure',
    ]);
    expect(texts[10]).toBe('Posejano ob 9:00. Redkvica dozori čez 15 minut. Kdaj bo to?');
  });

  it('has flowers in the garden, vegetables and fruit in the field', () => {
    expect(newProgress().home.beds).toHaveLength(BEDS);
    const noon = at(12).getTime();
    const rich = withStars(20);
    for (const id of PLANT_IDS) {
      expect(PLANTS[id].minutes % 5).toBe(0);
      expect(sowSeed(rich, 0, id, noon) === rich).toBe(isProduce(id));
      expect(sowSeed(rich, PLOT_BEDS, id, noon) === rich).toBe(!isProduce(id));
    }
    const picked = pickFlower(sowSeed(rich, BEDS - 1, 'carrot', noon), BEDS - 1, at(13).getTime());
    expect(picked.home.picked).toEqual({ carrot: 1 });
  });

  it('can bloom after midnight', () => {
    const late = createBloomTask(sowSeed(withStars(3), 0, 'rose', at(22, 50).getTime()).home.beds[0]!);
    expect(late.task.target).toEqual({ hour: 0, minute: 50 });
  });
});

describe('the alarm clock', () => {
  it('always starts at another time and can be worked out', () => {
    for (let i = 0; i < 400; i++) {
      const { task, request } = createAlarm();
      expect(sameFace(task.start, task.target)).toBe(false);
      expect(task.target.hour).toBeGreaterThanOrEqual(6);
      expect(task.target.hour).toBeLessThan(9);
      if (task.kind === BACKWARD_PHASE) {
        expect(toFaceMinutes(addMinutes(task.target, task.elapsed!.minutes))).toBe(toFaceMinutes(task.start));
      } else {
        expect(isValidReview({ kind: task.kind, ...task.target })).toBe(true);
      }
      expect(request).not.toContain('undefined');
      expect(alarmHint({ task, request }, { hour: 1, minute: 5 })).not.toBe('');
    }
  });
});

describe("Tika's day", () => {
  const now = (date: Date, progress = newProgress()) => tikaNow(date, {}, progress, today);

  it('follows the clock', () => {
    expect(now(at(3))).toMatchObject({ room: 'bedroom', doing: 'sleep' });
    expect(now(at(6, 50))).toMatchObject({ room: 'bedroom', doing: 'wake' });
    expect(now(at(7, 15))).toMatchObject({ room: 'kitchen', doing: 'eat' });
    expect(now(at(10))).toMatchObject({ room: 'living', doing: 'read' });
    expect(now(at(15))).toMatchObject({ room: 'garden', doing: 'garden' });
    expect(now(at(16))).toMatchObject({ room: 'field', doing: 'garden' });
    expect(now(at(19, 45)).text).toContain('20:00');
    expect(now(at(20)).text).toBe('Pššš, Tika spi. Zbudi se ob 6:45.');
  });

  it("gets up with the alarm from the day before, and keeps the child's bedtime", () => {
    const early = setAlarm(newProgress(), { hour: 8, minute: 10 }, '2026-03-09');
    expect(now(at(7, 30), early).text).toContain('8:10');
    expect(now(at(8, 15), early).doing).toBe('wake');
    expect(now(at(21), setAlarm(newProgress(), { hour: 7, minute: 5 }, today)).text).toContain('7:05');
    expect(tikaNow(at(20, 30), { sleep: { hour: 21, minute: 0 }, wake: null }, newProgress(), today).doing).toBe('read');
  });
});
