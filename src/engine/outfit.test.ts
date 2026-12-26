import { describe, expect, it } from 'vitest';
import { SCENES } from '../components/art/scenes';
import { GEAR_ART, PLUMAGE } from '../components/gearArt';
import { FIRST_GEAR, GEAR, nextGear, ownedGear, randomOutfit, SLOTS } from './outfit';
import { newProgress, type Progress } from './progress';

const at = (over: Partial<Progress>): Progress => ({ ...newProgress(), ...over });
const ids = (over: Partial<Progress>) => ownedGear(at(over)).map(g => g.id);

describe('wardrobe', () => {
  it('has a drawing for everything and no id or name twice', () => {
    for (const { id, slot } of GEAR) {
      const art: Record<string, unknown> = slot === 'color' ? PLUMAGE : slot === 'scene' ? SCENES : GEAR_ART[slot];
      expect(art[id], id).toBeTruthy();
    }
    expect(new Set(GEAR.map(g => g.id)).size).toBe(GEAR.length);
    expect(new Set(GEAR.map(g => g.name)).size).toBe(GEAR.length);
    expect(new Set(GEAR.map(g => g.slot)).size).toBe(SLOTS.length);
  });

  it('takes nothing away from children who already had it', () => {
    const before = { bow: 5, glasses: 15, cap: 30, scarf: 50, party: 75, 'star-glasses': 100, 'top-hat': 150, medal: 200, wizard: 275, crown: 400 };
    expect(Object.keys(before)).toEqual(FIRST_GEAR);
    for (const [id, score] of Object.entries(before)) expect(ids({ score }), id).toContain(id);
  });

  it('starts empty and gives things for everything a child does', () => {
    expect(ids({})).toEqual([]);
    expect(ids({ phaseWins: { 1: 5 } })).toEqual(['straw-hat']);
    expect(ids({ bestStreak: 7 })).toEqual(['backpack', 'mask']);
    expect(ids({ games: { 'memory-words': 9, 'sense-10': 1.1 } })).toEqual(['book']);
    expect(ids({ games: { 'sense-10': 1 } })).toEqual(['stopwatch']);
    expect(ids({ choreSets: 6 })).toEqual(['toothbrush', 'slippers']);
    expect(ids({ calendarWins: 5 })).toEqual(['bouquet']);
  });

  it('always shows the next thing to win with stars', () => {
    expect(nextGear({ score: 0 })).toMatchObject({ gear: { id: 'bow' }, left: 5, share: 0 });
    expect(nextGear({ score: 7 })).toMatchObject({ gear: { id: 'balloon' }, left: 3, share: 0.4 });
    expect(nextGear({ score: 600 })).toMatchObject({ gear: { id: 'rocket-boots' }, left: 50 });
    expect(nextGear({ score: 1000 })).toBeNull();
  });

  it('surprises only with things already won', () => {
    const progress = at({ score: 60 });
    const owned = ownedGear(progress).map(g => g.id);
    for (let i = 0; i < 200; i++) {
      expect(Object.values(randomOutfit(progress)).every(id => owned.includes(id))).toBe(true);
    }
  });
});
