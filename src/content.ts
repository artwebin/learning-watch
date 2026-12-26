import type { ThemeName } from './components/art/Scenery';
import { formatTime, isInWords, MIRROR_PHASE, type Phase, type Task } from './engine/gameEngine';
import type { Gear, Slot } from './engine/outfit';
import { spokenTime } from './engine/slovenianTime';

export const PHASE_TITLES: Record<Phase, string> = {
  1: 'Učimo se polne ure! 🕒',
  2: 'Učimo se polovične ure! 🕧',
  3: 'Učimo se četrtinke! 🕓',
  4: 'Učimo se minute! ⏱️',
  5: 'Učimo se 24-urni format! 🌍',
  6: 'Učimo se digitalne ure! 📱',
  7: 'Besedilne naloge! 📖',
  8: 'Splošno ponavljanje! 🎓',
  9: 'Speedrun izziv! ⚡',
  10: 'Učimo se povedati čas! 💬',
  11: 'Učimo se natančne minute! 🎯',
  12: 'Koliko časa mine? ⏳',
  13: 'Kdaj moraš začeti? 🧳',
  14: 'Rimske številke! 🏛️',
  15: 'Pet do, deset čez! 💡',
  16: 'Zjutraj ali zvečer? 🌙',
  17: 'Ura v ogledalu! 🪞',
  18: 'Popravi uro! 🔧',
  19: 'Dva koraka! 🏴‍☠️',
  20: 'Veliki finale! 👑',
};

/** Short names for the overview for parents. */
export const PHASE_NAMES: Record<Phase, string> = {
  1: 'Polne ure',
  2: 'Polovične ure',
  3: 'Četrtinke',
  4: 'Minute po 5',
  5: '24-urni čas',
  6: 'Digitalna ura',
  7: 'Besedilne naloge',
  8: 'Mešane naloge',
  9: 'Izziv na čas',
  10: 'Čas z besedami',
  11: 'Natančne minute',
  12: 'Trajanje',
  13: 'Računanje nazaj',
  14: 'Rimske številke',
  15: 'Besede po 5 minut',
  16: 'Zjutraj ali zvečer',
  17: 'Ura v ogledalu',
  18: 'Prehiteva, zaostaja',
  19: 'Dva koraka',
  20: 'Vse naloge skupaj',
};

/** Places on the map of Tika's world. */
export const PLACES: Record<Phase, { name: string }> = {
  1: { name: 'Vas polnih ur' },
  2: { name: 'Polovični most' },
  3: { name: 'Sadovnjak četrtink' },
  10: { name: 'Klepetavi gozd' },
  4: { name: 'Reka minut' },
  11: { name: 'Gora natančnosti' },
  5: { name: 'Otok 24 ur' },
  6: { name: 'Digitalno mesto' },
  7: { name: 'Grad zgodb' },
  12: { name: 'Železnica časa' },
  13: { name: 'Letališče odhodov' },
  8: { name: 'Sejem vseh ur' },
  9: { name: 'Dirkališče' },
  14: { name: 'Rimski tempelj' },
  15: { name: 'Svetilnik besed' },
  16: { name: 'Zvezdarna' },
  17: { name: 'Zrcalna jama' },
  18: { name: 'Dolina zmedenih ur' },
  19: { name: 'Gusarski zaliv' },
  20: { name: 'Palača časa' },
};

/** Landscape behind the tasks of a place. */
export const PHASE_THEMES: Record<Phase, ThemeName> = {
  1: 'meadow', 2: 'meadow', 3: 'meadow', 10: 'forest', 4: 'sea', 11: 'mountain', 5: 'sea',
  6: 'city', 7: 'castle', 12: 'desert', 13: 'meadow', 8: 'evening', 9: 'warm',
  14: 'desert', 15: 'sea', 16: 'evening', 17: 'mountain', 18: 'forest', 19: 'sea', 20: 'castle',
};

export const BADGES: { phase: Phase; title: string }[] = [
  { phase: 1, title: 'Urni Detektiv' },
  { phase: 2, title: 'Mojster Polovičk' },
  { phase: 3, title: 'Kralj Četrtink' },
  { phase: 10, title: 'Mojster Besed' },
  { phase: 4, title: 'Minutni Junak' },
  { phase: 11, title: 'Lovec Minut' },
  { phase: 5, title: 'Vojaški Časovnik' },
  { phase: 6, title: 'Digitalni Genij' },
  { phase: 7, title: 'Bralec Zgodb' },
  { phase: 12, title: 'Merilec Časa' },
  { phase: 13, title: 'Kapitan Odhodov' },
  { phase: 8, title: 'Doktor Časa' },
  { phase: 9, title: 'Hitrostni Prvak' },
  { phase: 14, title: 'Rimski Cesar' },
  { phase: 15, title: 'Čuvaj Svetilnika' },
  { phase: 16, title: 'Zvezdni Opazovalec' },
  { phase: 17, title: 'Zrcalni Vohun' },
  { phase: 18, title: 'Zdravnik Ur' },
  { phase: 19, title: 'Gusarski Kapitan' },
  { phase: 20, title: 'Gospodar Časa' },
];

/** What the child has to do, as one sentence: shown in parts on screen and read aloud whole. */
export const taskQuestion = (task: Task): string => {
  if (task.story) return task.story;
  if (task.mode === 'choose') {
    return isInWords(task.kind) ? 'Kako povemo ta čas?' : task.kind === MIRROR_PHASE ? 'Koliko je v resnici ura?' : 'Katera ura je to?';
  }
  const time = isInWords(task.kind) ? spokenTime(task.target) : formatTime(task.target);
  return task.scene
    ? `${task.scene.text} Nastavi uro na: ${time} ${task.scene.part}`.trim()
    : `Nastavi uro na: ${time}`;
};

export const SLOT_NAMES: Record<Slot, { emoji: string; name: string }> = {
  head: { emoji: '🎩', name: 'Glava' },
  eyes: { emoji: '👓', name: 'Oči' },
  neck: { emoji: '🧣', name: 'Vrat' },
  back: { emoji: '🦋', name: 'Hrbet' },
  hold: { emoji: '🎈', name: 'V krilu' },
  feet: { emoji: '👢', name: 'Noge' },
  color: { emoji: '🎨', name: 'Perje' },
  scene: { emoji: '🏞️', name: 'Kraj' },
};

/** What a child has to do to win a thing. */
export const unlockText = ({ unlock }: Gear): string => {
  switch (unlock.by) {
    case 'stars': return `${unlock.count} ⭐`;
    case 'phase': return `Opravi: ${PLACES[unlock.phase].name}`;
    case 'streak': return `Vadi ${daysCounted(unlock.count)} zapored`;
    case 'game': return unlock.key.startsWith('sense') ? 'Občutek za čas: 10 sekund, razlika največ 1 s'
      : unlock.key === 'memory-words' ? 'Spomin: ure in besede' : 'Spomin: ure in številke';
    case 'chores': return unlock.count === 1 ? 'Moj dan: opravi en seznam' : `Moj dan: opravi ${unlock.count} seznamov`;
    case 'calendar': return `Koledar: ${unlock.count} pravilnih odgovorov`;
  }
};

/** Dobiš 1 zvezdico, 2 zvezdici, 3 zvezdice, 5 zvezdic. */
export const starsText = (n: number): string => {
  const end = n % 100;
  return `${n} ${end === 1 ? 'zvezdico' : end === 2 ? 'zvezdici' : end === 3 || end === 4 ? 'zvezdice' : 'zvezdic'}`;
};

/** At the end of a round: was each task solved at the first try? */
export const roundText = (results: readonly boolean[]): string => {
  const stars = results.filter(Boolean).length;
  if (stars === 0) return 'Bravo, vse je rešeno! Poskusi še enkrat in ulovi zvezdice.';
  return `${stars === results.length ? 'Vse v prvem poskusu, neverjetno!' : 'Bravo!'} Dobiš ${starsText(stars)}.`;
};

/** 1 dan, 2 dneva, 3 dni ... */
export const daysCounted = (n: number): string =>
  `${n} ${n % 100 === 1 ? 'dan' : n % 100 === 2 ? 'dneva' : 'dni'}`;
