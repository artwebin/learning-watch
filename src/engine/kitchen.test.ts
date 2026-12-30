import { describe, expect, it } from 'vitest';
import { inKitchen, plantsIn, tikaNow } from './home';
import { cook, createDishTask, DISH_IDS, DISHES, dishHint, dishRequest, feed, freePot, FULL_HEARTS, FULL_STARS, heartsOn, inStock, isReady, missingFor, RAW_LIMIT, serve, solveDish } from './kitchen';
import { newProgress, type HomeState, type Progress } from './progress';

const at = (hour: number, minute = 0) => new Date(2026, 2, 10, hour, minute);
const ms = (hour: number, minute = 0) => at(hour, minute).getTime();
const today = '2026-03-10';
const withCrate = (picked: HomeState['picked']): Progress => ({ ...newProgress(), score: 50, home: { ...newProgress().home, picked } });

describe('feeding', () => {
  it('uses up the harvest but keeps the collection and the stars', () => {
    const fed = feed(withCrate({ carrot: 2 }), 'carrot', today);
    expect(inStock(fed.home, 'carrot')).toBe(1);
    expect(fed.home.picked).toEqual({ carrot: 2 });
    expect(fed).toMatchObject({ score: 50, home: { spent: 0 } });
    const empty = feed(fed, 'carrot', today);
    expect(feed(empty, 'carrot', today)).toBe(empty);
  });

  it('fills some hearts with raw food, and the last ones with a dish, for stars once a day', () => {
    let p = withCrate({ radish: 9, corn: 2 });
    for (let i = 0; i < 5; i++) p = feed(p, 'radish', today);
    expect(heartsOn(p.home, today)).toBe(RAW_LIMIT);
    expect(p.score).toBe(50);
    for (let i = 0; i < 2; i++) {
      p = serve(solveDish(cook(p, 0, 'corn-cob', ms(9)), 0), 0, ms(10), today);
      expect(heartsOn(p.home, today)).toBe(FULL_HEARTS);
      expect(p.score).toBe(50 + FULL_STARS);
    }
    expect(feed(p, 'radish', today).home.fed.hearts).toBe(FULL_HEARTS);
    expect(inStock(p.home, 'radish')).toBe(4);
    expect(heartsOn(p.home, '2026-03-11')).toBe(0);
    expect(heartsOn(feed(p, 'radish', '2026-03-11').home, '2026-03-11')).toBe(1);
  });
});

describe('cooking', () => {
  const crate = withCrate({ carrot: 1, tomato: 1, corn: 3 });
  const cooking = cook(crate, 0, 'veggie-soup', ms(17, 22));

  it('has a use for everything from the field, in times that the hands can show', () => {
    expect(new Set(DISH_IDS.flatMap(id => DISHES[id].needs))).toEqual(new Set(plantsIn('field')));
    expect(DISH_IDS.every(id => DISHES[id].minutes % 5 === 0)).toBe(true);
  });

  it('takes the ingredients once, into a free pot', () => {
    expect(missingFor(cooking.home, 'veggie-soup')).toEqual(['carrot', 'tomato']);
    expect(cook(cooking, 1, 'veggie-soup', ms(17, 22))).toBe(cooking);
    expect(cook(cooking, 0, 'corn-cob', ms(17, 22))).toBe(cooking);
    expect(freePot(cooking.home)).toBe(1);
    expect(freePot(cook(cooking, 1, 'corn-cob', ms(17, 22)).home)).toBe(-1);
  });

  it('is ready at the right time and waits for the child, who first works out the time', () => {
    const pot = cooking.home.pots[0]!;
    const solved = solveDish(cooking, 0);
    expect(serve(cooking, 0, ms(23), today)).toBe(cooking);
    expect(pot).toMatchObject({ startedAt: ms(17, 20), readyAt: ms(17, 40) });
    expect(isReady(pot, ms(17, 39))).toBe(false);
    expect(serve(solved, 0, ms(17, 39), today)).toBe(solved);
    const served = serve(solved, 0, ms(23), today);
    expect(served.home).toMatchObject({ pots: [null, null], served: { 'veggie-soup': 1 }, fed: { day: today, hearts: 2 } });
  });

  it('asks when Tika can eat', () => {
    const task = createDishTask(cooking.home.pots[0]!);
    expect(dishRequest(task)).toBe('Pripravljati začneva ob 17:20. Zelenjavna juha potrebuje 20 minut. Kdaj bom lahko jedla?');
    expect(task.task.target).toEqual({ hour: 17, minute: 40 });
    expect(dishHint(task, { hour: 5, minute: 20 })).toContain('Takrat šele začneva');
    expect(dishHint(task, { hour: 5, minute: 50 })).toContain('Začni pri 17:20');
    expect(solveDish(cooking, 0).home.pots[0]?.solved).toBe(true);
    const stew = createDishTask(cook(withCrate({ bean: 1, tomato: 1, corn: 1 }), 0, 'stew', ms(9)).home.pots[0]!);
    expect(dishRequest(stew)).toContain('potrebuje 1 uro.');
  });
});

it('Tika comes to the kitchen unless she sleeps', () => {
  const seen = (hour: number, minute = 0) => inKitchen(tikaNow(at(hour, minute), {}, newProgress(), today));
  expect(seen(10)).toMatchObject({ room: 'kitchen', doing: 'visit' });
  expect(seen(7, 15)).toMatchObject({ room: 'kitchen', doing: 'eat' });
  expect(seen(3)).toMatchObject({ room: 'bedroom', doing: 'sleep' });
});
