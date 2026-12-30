import type { Time } from '../engine/clockMath';
import { isUnlocked, isValidReview, PHASES, type Phase, type ReviewItem } from '../engine/gameEngine';
import { DAY_EVENTS, isTimeOfDay, type Routine } from '../engine/routine';
import {
  CHORE_EMOJI, MAX_CHORE_LABEL, MAX_CHORES, USUAL_CHORES, type Chore,
} from '../engine/chores';
import { BEDS, HOME_ITEMS, isProduce, place, PLANT_IDS, plantsIn, type Plant } from '../engine/home';
import { DISH_IDS, FULL_HEARTS, POTS, type Pot } from '../engine/kitchen';
import { FIRST_GEAR, GEAR, type Outfit } from '../engine/outfit';
import { GAME_KEYS, latestDays, MAX_RECENT, MAX_REVIEW, MISSION_IDS, newProgress, openAfterSpeedrun, type Progress } from '../engine/progress';

/** Player profiles, kept only in this browser's localStorage. */
export interface Profile {
  id: string;
  name: string;
  avatar: string;
  /** Read every task aloud, for children who don't read yet. */
  readAloud: boolean;
  /** Times from the child's day that appear in tasks. */
  routine: Routine;
  /** What Tika the owl wears. */
  outfit: Outfit;
  /** Things in the wardrobe the child has already looked at; the others are marked as new. */
  seenGear: string[];
  /** The family's own list; null means the usual one. */
  chores: Chore[] | null;
  progress: Progress;
}

export interface ProfileStore {
  version: 1;
  activeId: string | null;
  /** Belongs to the device, not to a child: silences effects and reading. */
  muted: boolean;
  profiles: Profile[];
}

export const STORAGE_KEY = 'watchProfiles';
export const DAMAGED_KEY = 'watchProfiles_damaged';
/** Single-player save used before profiles existed. */
export const LEGACY_KEY = 'watchGameProgression';

export const MAX_NAME_LENGTH = 20;
export const AVATARS = ['🦊', '🐼', '🦁', '🐸', '🐰', '🦄', '🐯', '🐙', '🦉', '🐬', '🐢', '🦖'];

const isRecord = (v: unknown): v is Record<string, unknown> =>
  typeof v === 'object' && v !== null && !Array.isArray(v);

const toCount = (v: unknown): number =>
  typeof v === 'number' && Number.isFinite(v) && v > 0 ? Math.floor(v) : 0;

const toPhase = (v: unknown): Phase => PHASES.find(p => p === v) ?? 1;

const parseReview = (raw: unknown): ReviewItem[] =>
  (Array.isArray(raw) ? raw : [])
    .filter(isRecord)
    .map(({ kind, hour, minute }) => ({ kind, hour, minute }) as ReviewItem)
    .filter(isValidReview)
    .slice(-MAX_REVIEW);

const parseRecent = (raw: unknown): Progress['recent'] => {
  if (!isRecord(raw)) return {};
  const entries = PHASES.map(p => {
    const answers = raw[p];
    return [p, Array.isArray(answers) ? answers.map(a => a === true).slice(-MAX_RECENT) : []] as const;
  });
  return Object.fromEntries(entries.filter(([, answers]) => answers.length > 0));
};

const parseDays = (raw: unknown): Record<string, number> =>
  latestDays(Object.fromEntries(
    Object.entries(isRecord(raw) ? raw : {})
      .filter(([day, count]) => /^\d{4}-\d{2}-\d{2}$/.test(day) && toCount(count) > 0)
      .map(([day, count]) => [day, toCount(count)]),
  ));

/** Zero is a real result: a perfect guess in the game with seconds. */
const parseGames = (raw: unknown): Progress['games'] =>
  Object.fromEntries(
    GAME_KEYS
      .map(key => [key, isRecord(raw) ? raw[key] : null] as const)
      .filter(([, result]) => typeof result === 'number' && Number.isFinite(result) && result >= 0),
  );

const parseRoutine = (raw: unknown): Routine => {
  if (!isRecord(raw)) return {};
  const routine: Routine = {};
  for (const { id } of DAY_EVENTS) {
    const value = raw[id];
    if (value === null) routine[id] = null;
    if (!isRecord(value)) continue;
    const time = { hour: value.hour, minute: value.minute } as Time;
    if (isTimeOfDay(time)) routine[id] = time;
  }
  return routine;
};

const parseOutfit = (raw: unknown): Outfit =>
  Object.fromEntries(
    GEAR.filter(g => isRecord(raw) && raw[g.slot] === g.id).map(g => [g.slot, g.id]),
  );

const textsIn = (raw: unknown): string[] =>
  Array.isArray(raw) ? raw.filter(v => typeof v === 'string') : [];

const parseSeenGear = (raw: unknown): string[] => {
  const seen = Array.isArray(raw) ? textsIn(raw) : FIRST_GEAR;
  return GEAR.filter(g => seen.includes(g.id)).map(g => g.id);
};

const parseChores = (raw: unknown): Chore[] | null => {
  if (!Array.isArray(raw)) return null;
  const emoji = [...CHORE_EMOJI, ...USUAL_CHORES.map(c => c.emoji)];
  const chores: Chore[] = [];
  for (const item of raw.filter(isRecord)) {
    const label = typeof item.label === 'string' ? item.label.trim().slice(0, MAX_CHORE_LABEL) : '';
    if (!label || typeof item.id !== 'string' || chores.some(c => c.id === item.id)) continue;
    const when = item.when === 'evening' ? 'evening' : 'morning';
    if (chores.filter(c => c.when === when).length >= MAX_CHORES) continue;
    chores.push({ id: item.id, label, when, emoji: emoji.find(e => e === item.emoji) ?? CHORE_EMOJI[0] });
  }
  return chores;
};

const parseChoreDay = (raw: unknown): Progress['chores'] =>
  isRecord(raw) && typeof raw.day === 'string'
    ? { day: raw.day, done: textsIn(raw.done), finished: textsIn(raw.finished) }
    : { day: '', done: [], finished: [] };

const parseMission = (raw: unknown): Progress['mission'] => {
  const id = isRecord(raw) && MISSION_IDS.find(m => m === raw.id);
  return isRecord(raw) && id && typeof raw.day === 'string'
    ? { day: raw.day, id, count: toCount(raw.count), done: raw.done === true }
    : newProgress().mission;
};

const parsePlant = (raw: unknown): Plant | null => {
  const flower = isRecord(raw) && PLANT_IDS.find(f => f === raw.flower);
  if (!isRecord(raw) || !flower || !toCount(raw.sownAt) || !toCount(raw.bloomsAt)) return null;
  return { flower, sownAt: toCount(raw.sownAt), bloomsAt: toCount(raw.bloomsAt), solved: raw.solved === true };
};

const parsePot = (raw: unknown): Pot | null => {
  const dish = isRecord(raw) && DISH_IDS.find(d => d === raw.dish);
  if (!isRecord(raw) || !dish || !toCount(raw.startedAt) || !toCount(raw.readyAt)) return null;
  return { dish, startedAt: toCount(raw.startedAt), readyAt: toCount(raw.readyAt), solved: raw.solved === true };
};

/** Only the counts that are above zero. */
const parseCounts = <T extends string>(ids: readonly T[], raw: unknown): Partial<Record<T, number>> =>
  Object.fromEntries(ids.map(id => [id, isRecord(raw) ? toCount(raw[id]) : 0] as const).filter(([, count]) => count > 0)) as Partial<Record<T, number>>;

const parseHome = (raw: unknown): Progress['home'] => {
  if (!isRecord(raw)) return newProgress().home;
  const { alarm, fed } = raw;
  const pots: unknown[] = Array.isArray(raw.pots) ? raw.pots : [];
  const beds: unknown[] = Array.isArray(raw.beds) ? raw.beds : [];
  const bought = textsIn(raw.owned);
  const owned = HOME_ITEMS.filter(i => bought.includes(i.id)).map(i => i.id);
  const alarmTime = isRecord(alarm) ? ({ hour: alarm.hour, minute: alarm.minute } as Time) : null;
  return {
    spent: toCount(raw.spent),
    owned,
    shown: textsIn(raw.shown).reduce<string[]>((shown, id) => {
      const item = HOME_ITEMS.find(i => i.id === id && owned.includes(id));
      return item ? place(shown, item) : shown;
    }, []),
    beds: Array.from({ length: BEDS }, (_, i) => parsePlant(beds[i])),
    picked: parseCounts(PLANT_IDS, raw.picked),
    used: parseCounts(plantsIn('field').filter(isProduce), raw.used),
    pots: Array.from({ length: POTS }, (_, i) => parsePot(pots[i])),
    served: parseCounts(DISH_IDS, raw.served),
    fed: isRecord(fed) && typeof fed.day === 'string' ? { day: fed.day, hearts: Math.min(FULL_HEARTS, toCount(fed.hearts)) } : { day: '', hearts: 0 },
    alarm: isRecord(alarm) && typeof alarm.day === 'string' && alarmTime && isTimeOfDay(alarmTime)
      ? { day: alarm.day, ...alarmTime } : null,
  };
};

/** Accepts anything and returns progress the game can safely use. */
const parseProgress = (raw: unknown): Progress => {
  if (!isRecord(raw)) return newProgress();
  const maxUnlockedPhase = toPhase(raw.maxUnlockedPhase);
  const currentPhase = toPhase(raw.currentPhase);
  const wins = isRecord(raw.phaseWins) ? raw.phaseWins : {};
  // Children who finished all stages before new ones were added can go on right away
  return openAfterSpeedrun({
    maxUnlockedPhase,
    currentPhase: isUnlocked(currentPhase, maxUnlockedPhase) ? currentPhase : maxUnlockedPhase,
    score: toCount(raw.score),
    phaseWins: Object.fromEntries(PHASES.filter(p => toCount(wins[p])).map(p => [p, toCount(wins[p])])),
    speedrunHighscore: toCount(raw.speedrunHighscore),
    review: parseReview(raw.review),
    recent: parseRecent(raw.recent),
    days: parseDays(raw.days),
    bestStreak: toCount(raw.bestStreak),
    lessons: Array.isArray(raw.lessons) ? PHASES.filter(p => (raw.lessons as unknown[]).includes(p)) : [],
    games: parseGames(raw.games),
    chores: parseChoreDay(raw.chores),
    choreSets: toCount(raw.choreSets),
    calendarWins: toCount(raw.calendarWins),
    mission: parseMission(raw.mission),
    home: parseHome(raw.home),
  });
};

const cleanName = (name: unknown): string =>
  typeof name === 'string' ? name.trim().slice(0, MAX_NAME_LENGTH).trim() : '';

const parseProfile = (raw: unknown): Profile | null => {
  if (!isRecord(raw) || typeof raw.id !== 'string' || !raw.id) return null;
  const name = cleanName(raw.name);
  if (!name) return null;
  const avatar = AVATARS.find(a => a === raw.avatar) ?? AVATARS[0];
  return {
    id: raw.id,
    name,
    avatar,
    readAloud: raw.readAloud === true,
    routine: parseRoutine(raw.routine),
    outfit: parseOutfit(raw.outfit),
    seenGear: parseSeenGear(raw.seenGear),
    chores: parseChores(raw.chores),
    progress: parseProgress(raw.progress),
  };
};

const parseStore = (text: string): ProfileStore | null => {
  let raw: unknown;
  try {
    raw = JSON.parse(text);
  } catch {
    return null;
  }
  if (!isRecord(raw) || !Array.isArray(raw.profiles)) return null;

  const profiles: Profile[] = [];
  for (const item of raw.profiles) {
    const profile = parseProfile(item);
    if (profile && !profiles.some(p => p.id === profile.id)) profiles.push(profile);
  }
  const activeId = profiles.some(p => p.id === raw.activeId) ? (raw.activeId as string) : null;
  return { version: 1, activeId, muted: raw.muted === true, profiles };
};

// Not crypto.randomUUID: it is missing when the app is opened over plain http on a home network.
const newId = () => `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 10)}`;

const emptyStore = (): ProfileStore => ({ version: 1, activeId: null, muted: false, profiles: [] });

export const nameTaken = (store: ProfileStore, name: string): boolean =>
  store.profiles.some(p => p.name.toLowerCase() === cleanName(name).toLowerCase());

/** Adds a profile and makes it the active one. */
export const addProfile = (
  store: ProfileStore, name: string, avatar: string, progress = newProgress(),
): ProfileStore => {
  const profile: Profile = { id: newId(), name: cleanName(name), avatar, readAloud: false, routine: {}, outfit: {}, seenGear: [], chores: null, progress };
  return { ...store, activeId: profile.id, profiles: [...store.profiles, profile] };
};

export const removeProfile = (store: ProfileStore, id: string): ProfileStore => ({
  ...store,
  activeId: store.activeId === id ? null : store.activeId,
  profiles: store.profiles.filter(p => p.id !== id),
});

const migrateLegacy = (text: string | null): ProfileStore => {
  if (!text) return emptyStore();
  try {
    const raw: unknown = JSON.parse(text);
    if (!isRecord(raw) || !cleanName(raw.playerName)) return emptyStore();
    return addProfile(emptyStore(), cleanName(raw.playerName), AVATARS[0], parseProgress(raw));
  } catch {
    return emptyStore();
  }
};

export const loadStore = (): ProfileStore => {
  try {
    const text = localStorage.getItem(STORAGE_KEY);
    if (text === null) return migrateLegacy(localStorage.getItem(LEGACY_KEY));
    const store = parseStore(text);
    if (store) return store;
    localStorage.setItem(DAMAGED_KEY, text); // keep it, the next save overwrites the original
  } catch {
    // Storage is blocked; saveStore reports it.
  }
  return emptyStore();
};

/** Returns false when the browser refuses to store the data. */
export const saveStore = (store: ProfileStore): boolean => {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(store));
    return true;
  } catch {
    return false;
  }
};

export const exportStore = (store: ProfileStore): string =>
  JSON.stringify({ ...store, activeId: null }, null, 2);

/**
 * Adds the profiles from a backup file. If the same profile is on both sides, the one
 * with more stars stays, so an old backup can't undo newer progress.
 * Returns null when the file isn't a backup.
 */
export const importProfiles = (store: ProfileStore, text: string): ProfileStore | null => {
  const incoming = parseStore(text);
  if (!incoming || incoming.profiles.length === 0) return null;

  let result = store;
  for (const profile of incoming.profiles) {
    const existing = result.profiles.find(p => p.id === profile.id);
    if (existing) {
      if (profile.progress.score > existing.progress.score) {
        result = {
          ...result,
          profiles: result.profiles.map(p =>
            p.id === profile.id ? { ...p, progress: profile.progress } : p),
        };
      }
      continue;
    }
    let name = profile.name;
    for (let n = 2; nameTaken(result, name); n++) {
      name = `${profile.name.slice(0, MAX_NAME_LENGTH - 4)} ${n}`;
    }
    result = { ...result, profiles: [...result.profiles, { ...profile, name }] };
  }
  return result;
};
