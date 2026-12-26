import type { Phase } from './gameEngine';
import { isPhaseFinished, type GameKey, type Progress } from './progress';

/** Where a thing goes. "color" changes Tika's feathers and "scene" the place she stands in. */
export type Slot = 'head' | 'eyes' | 'neck' | 'back' | 'hold' | 'feet' | 'color' | 'scene';
export const SLOTS: readonly Slot[] = ['head', 'eyes', 'neck', 'back', 'hold', 'feet', 'color', 'scene'];

/** How a thing is won. None of these can be lost again, so neither can the thing. */
export type Unlock =
  | { by: 'stars'; count: number }
  | { by: 'phase'; phase: Phase }
  | { by: 'streak'; count: number }
  /** A saved result in the playground; with a limit it must be at most this (lower is better). */
  | { by: 'game'; key: GameKey; atMost?: number }
  | { by: 'chores'; count: number }
  | { by: 'calendar'; count: number };

export interface Gear {
  id: string;
  name: string;
  slot: Slot;
  unlock: Unlock;
}

const stars = (count: number, slot: Slot, id: string, name: string): Gear => ({ id, name, slot, unlock: { by: 'stars', count } });
const phase = (phase: Phase, slot: Slot, id: string, name: string): Gear => ({ id, name, slot, unlock: { by: 'phase', phase } });
const special = (unlock: Unlock, slot: Slot, id: string, name: string): Gear => ({ id, name, slot, unlock });

/**
 * Ids are saved in profiles, so they must not change, and nothing may become harder to win:
 * a child would lose what they already have. What is won is worked out from the progress.
 */
export const GEAR: readonly Gear[] = [
  stars(5, 'neck', 'bow', 'pentlja'),
  stars(10, 'hold', 'balloon', 'balon'),
  stars(15, 'eyes', 'glasses', 'očala'),
  stars(20, 'color', 'pink', 'rožnato perje'),
  stars(25, 'feet', 'boots', 'gumijasti škornji'),
  stars(30, 'head', 'cap', 'kapa'),
  stars(35, 'hold', 'ice-cream', 'sladoled'),
  stars(40, 'scene', 'beach', 'plaža'),
  stars(45, 'eyes', 'sunglasses', 'sončna očala'),
  stars(50, 'neck', 'scarf', 'šal'),
  stars(60, 'head', 'chef', 'kuharska kapa'),
  stars(70, 'back', 'cape', 'junaško ogrinjalo'),
  stars(75, 'head', 'party', 'praznična kapica'),
  stars(80, 'color', 'blue', 'modro perje'),
  stars(90, 'hold', 'wand', 'čarobna palica'),
  stars(100, 'eyes', 'star-glasses', 'zvezdasta očala'),
  stars(110, 'scene', 'snow', 'zasnežen hrib'),
  stars(120, 'eyes', 'heart-glasses', 'srčkasta očala'),
  stars(130, 'feet', 'skates', 'kotalke'),
  stars(140, 'neck', 'pearls', 'ogrlica'),
  stars(150, 'head', 'top-hat', 'cilinder'),
  stars(160, 'hold', 'umbrella', 'dežnik'),
  stars(175, 'head', 'cowboy', 'kavbojski klobuk'),
  stars(185, 'scene', 'space', 'vesolje'),
  stars(200, 'neck', 'medal', 'medalja'),
  stars(215, 'hold', 'guitar', 'kitara'),
  stars(230, 'head', 'pirate', 'piratski klobuk'),
  stars(245, 'color', 'green', 'zeleno perje'),
  stars(260, 'back', 'fairy', 'vilinska krila'),
  stars(275, 'head', 'wizard', 'čarovniški klobuk'),
  stars(290, 'neck', 'tie', 'kravata'),
  stars(310, 'head', 'unicorn', 'samorogov rog'),
  stars(330, 'scene', 'castle', 'grad'),
  stars(350, 'back', 'jetpack', 'raketni nahrbtnik'),
  stars(375, 'head', 'space-helmet', 'vesoljska čelada'),
  stars(400, 'head', 'crown', 'krona'),
  stars(430, 'color', 'purple', 'vijolično perje'),
  stars(460, 'hold', 'sceptre', 'žezlo'),
  stars(500, 'scene', 'disco', 'plesišče'),
  stars(550, 'back', 'dragon', 'zmajeva krila'),
  stars(600, 'color', 'rainbow', 'mavrično perje'),
  stars(650, 'feet', 'rocket-boots', 'raketni škornji'),
  stars(700, 'neck', 'star-chain', 'zvezdna ogrlica'),
  stars(750, 'scene', 'underwater', 'morsko dno'),
  stars(825, 'eyes', 'rainbow-glasses', 'mavrična očala'),
  stars(900, 'back', 'phoenix', 'ognjena krila'),
  stars(1000, 'color', 'galaxy', 'vesoljsko perje'),

  phase(1, 'head', 'straw-hat', 'slamnik'),
  phase(2, 'hold', 'flag', 'zastavica'),
  phase(3, 'hold', 'apple', 'jabolko'),
  phase(10, 'head', 'flowers', 'cvetlični venček'),
  phase(4, 'eyes', 'goggles', 'plavalna očala'),
  phase(11, 'head', 'beanie', 'zimska kapa'),
  phase(5, 'neck', 'lei', 'havajski venec'),
  phase(6, 'head', 'headphones', 'slušalke'),
  phase(7, 'back', 'cloak', 'kraljevski plašč'),
  phase(12, 'head', 'conductor', 'sprevodniška kapa'),
  phase(13, 'head', 'pilot', 'pilotska kapa'),
  phase(8, 'head', 'jester', 'norčevska kapa'),
  phase(9, 'head', 'racer', 'dirkaška čelada'),
  phase(14, 'head', 'laurel', 'zlat lovorov venec'),
  phase(15, 'hold', 'lantern', 'svetilka'),
  phase(16, 'back', 'star-cape', 'zvezdni plašč'),
  phase(17, 'eyes', 'crystal-glasses', 'kristalna očala'),
  phase(18, 'head', 'cuckoo', 'hišica s kukavico'),
  phase(19, 'hold', 'spyglass', 'gusarski daljnogled'),
  phase(20, 'head', 'time-crown', 'krona časa'),

  special({ by: 'streak', count: 3 }, 'back', 'backpack', 'nahrbtnik'),
  special({ by: 'streak', count: 7 }, 'eyes', 'mask', 'junaška maska'),
  special({ by: 'streak', count: 14 }, 'back', 'butterfly', 'metuljeva krila'),
  special({ by: 'streak', count: 30 }, 'color', 'gold', 'zlato perje'),
  special({ by: 'game', key: 'memory-digits' }, 'eyes', 'monocle', 'monokel'),
  special({ by: 'game', key: 'memory-words' }, 'hold', 'book', 'knjiga'),
  special({ by: 'game', key: 'sense-10', atMost: 1 }, 'neck', 'stopwatch', 'štoparica'),
  special({ by: 'chores', count: 1 }, 'hold', 'toothbrush', 'zobna ščetka'),
  special({ by: 'chores', count: 6 }, 'feet', 'slippers', 'copati'),
  special({ by: 'chores', count: 16 }, 'head', 'nightcap', 'spalna kapa'),
  special({ by: 'calendar', count: 5 }, 'hold', 'bouquet', 'šopek'),
  special({ by: 'calendar', count: 20 }, 'scene', 'autumn', 'jesenski gozd'),
];

/** What could be won before the wardrobe grew; children who had these have already seen them. */
export const FIRST_GEAR: readonly string[] = [
  'bow', 'glasses', 'cap', 'scarf', 'party', 'star-glasses', 'top-hat', 'medal', 'wizard', 'crown',
];

/** What she wears now: at most one thing per slot. */
export type Outfit = Partial<Record<Slot, string>>;

export const isOwned = ({ unlock }: Gear, progress: Progress): boolean => {
  switch (unlock.by) {
    case 'stars': return progress.score >= unlock.count;
    case 'phase': return isPhaseFinished(progress, unlock.phase);
    case 'streak': return progress.bestStreak >= unlock.count;
    case 'game': return (progress.games[unlock.key] ?? Infinity) <= (unlock.atMost ?? Number.MAX_VALUE);
    case 'chores': return progress.choreSets >= unlock.count;
    case 'calendar': return progress.calendarWins >= unlock.count;
  }
};

export const ownedGear = (progress: Progress): Gear[] => GEAR.filter(g => isOwned(g, progress));

export interface NextGear {
  gear: Gear;
  /** Stars still missing. */
  left: number;
  /** Share of the way from the previous thing, 0-1. */
  share: number;
}

/** The next thing that comes with stars, so there is always something close to look forward to. */
export const nextGear = ({ score }: Pick<Progress, 'score'>): NextGear | null => {
  let previous = 0;
  for (const gear of GEAR) {
    if (gear.unlock.by !== 'stars') continue;
    const { count } = gear.unlock;
    if (count > score) return { gear, left: count - score, share: (score - previous) / (count - previous) };
    previous = count;
  }
  return null;
};

export const isWearing = (outfit: Outfit, gear: Gear): boolean => outfit[gear.slot] === gear.id;

export const wear = (outfit: Outfit, gear: Gear): Outfit => ({ ...outfit, [gear.slot]: gear.id });

/** Puts a thing on, or takes it off when she already wears it. */
export const toggleGear = (outfit: Outfit, gear: Gear): Outfit => {
  if (!isWearing(outfit, gear)) return wear(outfit, gear);
  const next = { ...outfit };
  delete next[gear.slot];
  return next;
};

/** A surprise from the things won so far: something in most slots. */
export const randomOutfit = (progress: Progress): Outfit => {
  const owned = ownedGear(progress);
  const outfit: Outfit = {};
  for (const slot of SLOTS) {
    const choices = owned.filter(g => g.slot === slot);
    if (choices.length > 0 && Math.random() < 0.8) outfit[slot] = choices[Math.floor(Math.random() * choices.length)].id;
  }
  return outfit;
};
