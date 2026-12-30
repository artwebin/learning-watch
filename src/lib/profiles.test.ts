import { newProgress } from '../engine/progress';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import {
  addProfile, DAMAGED_KEY, exportStore, importProfiles, LEGACY_KEY, loadStore, removeProfile,
  saveStore, STORAGE_KEY, type ProfileStore,
} from './profiles';

let data: Map<string, string>;

beforeEach(() => {
  data = new Map();
  vi.stubGlobal('localStorage', {
    getItem: (k: string) => data.get(k) ?? null,
    setItem: (k: string, v: string) => void data.set(k, v),
  });
});

const empty: ProfileStore = { version: 1, activeId: null, muted: false, profiles: [] };

const withScore = (store: ProfileStore, score: number): ProfileStore => ({
  ...store,
  profiles: store.profiles.map(p => ({ ...p, progress: { ...p.progress, score } })),
});

describe('storage', () => {
  it('saves and loads several profiles', () => {
    const store = addProfile(addProfile(empty, 'Luka', '🐼'), 'Ana', '🦁');
    expect(saveStore(store)).toBe(true);
    expect(loadStore()).toEqual(store);
  });

  it('keeps progress when nobody is playing', () => {
    const store = { ...withScore(addProfile(empty, 'Luka', '🐼'), 12), activeId: null };
    saveStore(store);
    expect(loadStore().profiles[0].progress.score).toBe(12);
  });

  it('takes over the save from the previous version', () => {
    data.set(LEGACY_KEY, JSON.stringify({
      playerName: 'Luka', maxUnlockedPhase: 4, currentPhase: 3, score: 17, level: 18,
      phaseWins: { 1: 5, 2: 5, 3: 7 }, speedrunHighscore: 0,
    }));
    const store = loadStore();
    expect(store.profiles).toHaveLength(1);
    expect(store.activeId).toBe(store.profiles[0].id);
    expect(store.profiles[0]).toMatchObject({
      name: 'Luka',
      progress: { maxUnlockedPhase: 4, currentPhase: 3, score: 17, phaseWins: { 1: 5, 2: 5, 3: 7 } },
    });
  });

  it('does not bring the old save back after its profile is deleted', () => {
    data.set(LEGACY_KEY, JSON.stringify({ playerName: 'Luka' }));
    const store = loadStore();
    saveStore(removeProfile(store, store.profiles[0].id));
    expect(loadStore().profiles).toHaveLength(0);
  });

  it('sets damaged data aside instead of losing it', () => {
    data.set(STORAGE_KEY, '{oops');
    expect(loadStore()).toEqual(empty);
    expect(data.get(DAMAGED_KEY)).toBe('{oops');
  });

  it('keeps the practice history and the mute switch', () => {
    const store = { ...addProfile(empty, 'Luka', '🐼'), muted: true };
    store.profiles[0].progress = {
      ...store.profiles[0].progress, recent: { 3: [true, false] }, days: { '2026-01-05': 4 },
    };
    saveStore(store);
    expect(loadStore()).toEqual(store);
  });

  it('opens saves without practice history and drops damaged history', () => {
    data.set(STORAGE_KEY, JSON.stringify({
      profiles: [
        { id: 'a', name: 'Luka', progress: { score: 3 } },
        { id: 'b', name: 'Ana', progress: { recent: { 3: 'x', 99: [true], 4: [true, 1] }, days: { danes: 4, '2026-01-05': -1, '2026-01-06': 2 } } },
      ],
    }));
    const store = loadStore();
    expect(store.muted).toBe(false);
    expect(store.profiles[0].progress).toMatchObject({ score: 3, recent: {}, days: {} });
    expect(store.profiles[1].progress.recent).toEqual({ 4: [true, false] });
    expect(store.profiles[1].progress.days).toEqual({ '2026-01-06': 2 });
  });

  it('keeps the times of the day and drops impossible ones', () => {
    const store = addProfile(empty, 'Luka', '🐼');
    store.profiles[0].routine = { sleep: { hour: 19, minute: 40 }, homework: null };
    saveStore(store);
    expect(loadStore()).toEqual(store);

    data.set(STORAGE_KEY, JSON.stringify({
      profiles: [{ id: 'a', name: 'Ana', routine: { sleep: { hour: 25, minute: 0 }, wake: 'x', lunch: null, other: null } }],
    }));
    expect(loadStore().profiles[0].routine).toEqual({ lunch: null });
  });

  it('keeps lessons and what Tika wears, and drops unknown ones', () => {
    const store = addProfile(empty, 'Luka', '🐼');
    store.profiles[0].outfit = { head: 'cap', neck: 'bow' };
    store.profiles[0].progress = { ...store.profiles[0].progress, lessons: [1, 2] };
    saveStore(store);
    expect(loadStore()).toEqual(store);

    data.set(STORAGE_KEY, JSON.stringify({
      profiles: [{ id: 'a', name: 'Ana', outfit: { head: 'bow', eyes: 'glasses', tail: 'cap' }, progress: { lessons: [1, 'x', 99] } }],
    }));
    expect(loadStore().profiles[0].outfit).toEqual({ eyes: 'glasses' });
    expect(loadStore().profiles[0].progress.lessons).toEqual([1]);
  });

  it('keeps playground records, a perfect zero included, and drops damaged ones', () => {
    data.set(STORAGE_KEY, JSON.stringify({
      profiles: [{ id: 'a', name: 'Ana', progress: { games: { 'sense-10': 0, 'memory-digits': 9, 'sense-30': -1, 'sense-60': 'x', other: 3 } } }],
    }));
    expect(loadStore().profiles[0].progress.games).toEqual({ 'sense-10': 0, 'memory-digits': 9 });
  });

  it('repairs impossible values', () => {
    data.set(STORAGE_KEY, JSON.stringify({
      profiles: [{ id: 'a', name: ' Luka ', avatar: '?', progress: { maxUnlockedPhase: 3, currentPhase: 99, score: -5 } }],
    }));
    expect(loadStore().profiles[0]).toMatchObject({
      name: 'Luka', avatar: '🦊', progress: { maxUnlockedPhase: 3, currentPhase: 1, score: 0 },
    });
  });

  it('opens the new stages to children who finished the first thirteen', () => {
    const saved = (speedrunHighscore: number) => {
      data.set(STORAGE_KEY, JSON.stringify({
        profiles: [{ id: 'a', name: 'Luka', progress: { maxUnlockedPhase: 9, currentPhase: 8, score: 200, speedrunHighscore } }],
      }));
      return loadStore().profiles[0].progress;
    };
    expect(saved(4)).toMatchObject({ maxUnlockedPhase: 14, currentPhase: 8, score: 200, speedrunHighscore: 4 });
    expect(saved(0).maxUnlockedPhase).toBe(9);
  });

  it('loads profiles saved before reading aloud and repetition were added', () => {
    data.set(STORAGE_KEY, JSON.stringify({
      version: 1, activeId: 'a', profiles: [{
        id: 'a', name: 'Luka', avatar: '🐼',
        progress: { maxUnlockedPhase: 9, currentPhase: 9, score: 47, phaseWins: { 1: 5 }, speedrunHighscore: 4 },
      }],
    }));
    expect(loadStore().profiles[0]).toMatchObject({
      readAloud: false, progress: { maxUnlockedPhase: 14, currentPhase: 9, score: 47, review: [] },
    });
  });

  it('keeps valid mistakes and drops impossible ones', () => {
    const store = addProfile(empty, 'Luka', '🐼');
    const good = { kind: 10, hour: 3, minute: 45 };
    const review = [good, { kind: 6, hour: 3, minute: 7 }, { kind: 'x' }, null];
    data.set(STORAGE_KEY, JSON.stringify({
      ...store, profiles: [{ ...store.profiles[0], progress: { ...store.profiles[0].progress, review } }],
    }));
    expect(loadStore().profiles[0].progress.review).toEqual([good]);
  });

  it('reports when the browser refuses to save', () => {
    vi.stubGlobal('localStorage', { setItem: () => { throw new Error('full'); } });
    expect(saveStore(empty)).toBe(false);
  });
});

describe('backup', () => {
  it('moves profiles to an empty device', () => {
    const store = withScore(addProfile(empty, 'Luka', '🐼'), 9);
    expect(importProfiles(empty, exportStore(store))?.profiles).toEqual(store.profiles);
  });

  it('never lowers progress of the same profile', () => {
    const old = withScore(addProfile(empty, 'Luka', '🐼'), 5);
    const newer = withScore(old, 30);
    expect(importProfiles(newer, exportStore(old))?.profiles[0].progress.score).toBe(30);
    expect(importProfiles(old, exportStore(newer))?.profiles[0].progress.score).toBe(30);
  });

  it('keeps both when two different profiles share a name', () => {
    const here = addProfile(empty, 'Luka', '🐼');
    const there = addProfile(empty, 'Luka', '🦁');
    expect(importProfiles(here, exportStore(there))?.profiles.map(p => p.name)).toEqual(['Luka', 'Luka 2']);
  });

  it('rejects files that are not a backup', () => {
    for (const text of ['', 'hello', '{}', '{"profiles":[]}', '[1]']) {
      expect(importProfiles(empty, text)).toBeNull();
    }
  });
});

describe('wardrobe and chores', () => {
  it('saves them', () => {
    const store = addProfile(empty, 'Luka', '🐼');
    Object.assign(store.profiles[0], {
      seenGear: ['bow'],
      outfit: { back: 'cape', scene: 'beach' },
      chores: [{ id: 'own-1', emoji: '🐶', label: 'Sprehod s psom', when: 'evening' }],
    });
    Object.assign(store.profiles[0].progress, { choreSets: 3, calendarWins: 7, chores: { day: '2026-03-02', done: ['bed'], finished: [] } });
    saveStore(store);
    expect(loadStore()).toEqual(store);
  });

  it('marks only the added things as new in older saves, and drops damaged chores', () => {
    data.set(STORAGE_KEY, JSON.stringify({
      profiles: [{ id: 'a', name: 'Ana', progress: { score: 60 }, chores: [{ id: 'x', label: ' ' }, 5, { id: 'y', label: 'Branje', emoji: '<b>' }] }],
    }));
    const [ana] = loadStore().profiles;
    expect(ana.seenGear).toContain('crown');
    expect(ana.seenGear).not.toContain('balloon');
    expect(ana.chores).toEqual([{ id: 'y', label: 'Branje', emoji: '⭐', when: 'morning' }]);
    expect(ana.progress).toMatchObject({ choreSets: 0, calendarWins: 0, chores: { done: [] } });
  });
});

describe("Tika's house", () => {
  it('is saved', () => {
    const store = addProfile(empty, 'Luka', '🐼');
    store.profiles[0].progress.home = {
      spent: 28, owned: ['rug-round', 'sofa-red'], shown: ['sofa-red'],
      beds: [null, { flower: 'rose', sownAt: 1000, bloomsAt: 9000, solved: true }, null, null, null, null],
      picked: { daisy: 2, carrot: 3 }, used: { carrot: 1 }, served: { pie: 2 }, fed: { day: '2026-03-01', hearts: 4 },
      pots: [null, { dish: 'stew', startedAt: 1000, readyAt: 9000, solved: false }], alarm: { day: '2026-03-02', hour: 7, minute: 15 },
    };
    saveStore(store);
    // Older profiles have only the six beds of the garden; the field is added to them.
    store.profiles[0].progress.home.beds.push(...Array<null>(6).fill(null));
    expect(loadStore()).toEqual(store);
  });

  it('is empty in older saves and drops damaged parts', () => {
    data.set(STORAGE_KEY, JSON.stringify({ profiles: [
      { id: 'a', name: 'Ana', progress: { score: 60 } },
      { id: 'b', name: 'Bor', progress: { home: {
        spent: -4, owned: ['cat', 'dragon'], shown: ['table', 'cat', 5], beds: [{ flower: 'weed' }, 3], picked: { rose: 'x' }, used: { carrot: -1 }, pots: [{ dish: 'mud' }], served: 7, fed: { day: 3 }, alarm: { day: 'x', hour: 99, minute: 0 },
      } } },
    ] }));
    const [ana, bor] = loadStore().profiles.map(p => p.progress.home);
    expect(ana).toEqual(newProgress().home);
    expect(bor).toEqual({ ...newProgress().home, owned: ['cat'], shown: ['cat'] });
  });
});
