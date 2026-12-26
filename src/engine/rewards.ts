import { isOwned, ownedGear, type Gear } from './outfit';
import { isHomeOpen } from './home';
import type { Phase } from './gameEngine';
import { currentStreak, DAILY_GOAL, type Progress } from './progress';

export interface Sticker {
  emoji: string;
  name: string;
}

const theme = (title: string, items: [emoji: string, name: string][]) =>
  ({ title, stickers: items.map(([emoji, name]): Sticker => ({ emoji, name })) });

/**
 * Which stickers a child owns is worked out from the stars and this list, not saved.
 * Changing it would therefore change the albums children already have. New stickers go to MORE_PAGES.
 */
const FIRST_PAGES = [
  theme('Živali', [
    ['🐶', 'kuža'], ['🐱', 'muca'], ['🐨', 'koala'], ['🦒', 'žirafa'], ['🐘', 'slon'], ['🐧', 'pingvin'],
    ['🦔', 'jež'], ['🐝', 'čebela'], ['🦋', 'metulj'], ['🐳', 'kit'], ['🦜', 'papiga'], ['🐿️', 'veverica'],
  ]),
  theme('Vesolje', [
    ['🚀', 'raketa'], ['🪐', 'planet'], ['🌍', 'Zemlja'], ['🌙', 'Luna'], ['☀️', 'Sonce'], ['☄️', 'komet'],
    ['🛸', 'leteči krožnik'], ['👽', 'vesoljček'], ['🤖', 'robot'], ['🛰️', 'satelit'], ['🌈', 'mavrica'], ['🔭', 'teleskop'],
  ]),
  theme('Hrana', [
    ['🍎', 'jabolko'], ['🍓', 'jagoda'], ['🍌', 'banana'], ['🍉', 'lubenica'], ['🍕', 'pica'], ['🍦', 'sladoled'],
    ['🍩', 'krof'], ['🧁', 'kolaček'], ['🥕', 'korenček'], ['🌽', 'koruza'], ['🥨', 'presta'], ['🍪', 'piškot'],
  ]),
  theme('Vozila', [
    ['🚂', 'vlak'], ['🚗', 'avto'], ['🚒', 'gasilski avto'], ['🚜', 'traktor'], ['🚁', 'helikopter'], ['✈️', 'letalo'],
    ['⛵', 'jadrnica'], ['🚲', 'kolo'], ['🏎️', 'dirkalnik'], ['🚌', 'avtobus'], ['🛴', 'skiro'], ['🚢', 'ladja'],
  ]),
];

/** Won only after all of the first pages, so that nobody's album is mixed anew. */
const MORE_PAGES = [
  theme('Morje', [
    ['🐙', 'hobotnica'], ['🐠', 'ribica'], ['🦀', 'rakec'], ['🐬', 'delfin'], ['🦈', 'morski pes'], ['🐢', 'želva'],
    ['🦞', 'jastog'], ['🐚', 'školjka'], ['🐡', 'napihovalka'], ['🦑', 'ligenj'], ['🦦', 'vidra'], ['🦐', 'kozica'],
  ]),
  theme('Šport in glasba', [
    ['⚽', 'nogomet'], ['🏀', 'košarka'], ['🎾', 'tenis'], ['🏓', 'namizni tenis'], ['⛸️', 'drsalke'], ['🛹', 'rolka'],
    ['🎸', 'kitara'], ['🥁', 'boben'], ['🎺', 'trobenta'], ['🎻', 'violina'], ['🎹', 'klavir'], ['🪁', 'zmaj'],
  ]),
];

export const ALBUM = [...FIRST_PAGES, ...MORE_PAGES];
export const ALBUM_SIZE = ALBUM.flatMap(t => t.stickers).length;
export const STARS_PER_STICKER = 10;

/** Special stickers for practising several days in a row. */
export const STREAK_STICKERS: (Sticker & { days: number })[] = [
  { days: 3, emoji: '🥉', name: '3 dni zapored' },
  { days: 7, emoji: '🥈', name: '7 dni zapored' },
  { days: 14, emoji: '🥇', name: '14 dni zapored' },
  { days: 30, emoji: '👑', name: '30 dni zapored' },
];

/** A stable number from a text (FNV-1a), mixed at the end so that similar texts end up far apart. */
const hash = (text: string): number => {
  let h = 0x811c9dc5;
  for (let i = 0; i < text.length; i++) h = Math.imul(h ^ text.charCodeAt(i), 0x01000193);
  h = Math.imul(h ^ (h >>> 16), 0x85ebca6b);
  h = Math.imul(h ^ (h >>> 13), 0xc2b2ae35);
  return (h ^ (h >>> 16)) >>> 0;
};

/** Album stickers in the order they were won. The order is mixed differently for every child. */
export const albumStickers = (profileId: string, score: number): Sticker[] =>
  [FIRST_PAGES, MORE_PAGES]
    .flatMap(pages => pages
      .flatMap(t => t.stickers)
      .map(sticker => ({ sticker, order: hash(`${profileId}:${sticker.name}`) }))
      .sort((a, b) => a.order - b.order))
    .slice(0, Math.floor(score / STARS_PER_STICKER))
    .map(({ sticker }) => sticker);

export interface Reward {
  /** Newly unlocked phase. */
  phase: Phase | null;
  /** Days in a row, when today's goal was just reached. */
  streak: number | null;
  stickers: Sticker[];
  /** New things for Tika to wear. */
  gear: Gear[];
  /** Tika's task of the day was just finished. */
  mission: boolean;
  /** The first journey is done, so Tika's house has just opened. */
  home: boolean;
}

/** What the child has won between two states, or null when there is nothing to celebrate. */
export const newReward = (before: Progress, after: Progress, profileId: string, today: string): Reward | null => {
  const reachedGoal = (before.days[today] ?? 0) < DAILY_GOAL && (after.days[today] ?? 0) >= DAILY_GOAL;
  const reward: Reward = {
    phase: after.maxUnlockedPhase === before.maxUnlockedPhase ? null : after.maxUnlockedPhase,
    streak: reachedGoal ? currentStreak(after.days, today) : null,
    stickers: [
      ...albumStickers(profileId, after.score).slice(albumStickers(profileId, before.score).length),
      ...STREAK_STICKERS.filter(s => s.days > before.bestStreak && s.days <= after.bestStreak),
    ],
    gear: ownedGear(after).filter(g => !isOwned(g, before)),
    mission: after.mission.done && !(before.mission.done && before.mission.day === after.mission.day),
    home: isHomeOpen(after) && !isHomeOpen(before),
  };
  return reward.phase || reward.streak || reward.stickers.length > 0 || reward.gear.length > 0 || reward.mission || reward.home ? reward : null;
};
