import { formatTime, type Phase, type Task } from './engine/gameEngine';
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
};

/** Places on the map of Tika's world. */
export const PLACES: Record<Phase, { name: string; emoji: string; around: string }> = {
  1: { name: 'Vas polnih ur', emoji: '🏡', around: '🌳' },
  2: { name: 'Polovični most', emoji: '🌉', around: '🌼' },
  3: { name: 'Sadovnjak četrtink', emoji: '🍎', around: '🐿️' },
  10: { name: 'Klepetavi gozd', emoji: '🌲', around: '🦜' },
  4: { name: 'Reka minut', emoji: '🛶', around: '🐟' },
  11: { name: 'Gora natančnosti', emoji: '⛰️', around: '🦅' },
  5: { name: 'Otok 24 ur', emoji: '🏝️', around: '🐬' },
  6: { name: 'Digitalno mesto', emoji: '🏙️', around: '🚕' },
  7: { name: 'Grad zgodb', emoji: '🏰', around: '🐉' },
  12: { name: 'Železnica časa', emoji: '🚂', around: '🌵' },
  13: { name: 'Letališče odhodov', emoji: '🛫', around: '🧳' },
  8: { name: 'Sejem vseh ur', emoji: '🎪', around: '🎈' },
  9: { name: 'Dirkališče', emoji: '🏁', around: '🏎️' },
};

export const BADGES: { phase: Phase; title: string; emoji: string }[] = [
  { phase: 1, title: 'Urni Detektiv', emoji: '🕐' },
  { phase: 2, title: 'Mojster Polovičk', emoji: '🕧' },
  { phase: 3, title: 'Kralj Četrtink', emoji: '🕓' },
  { phase: 10, title: 'Mojster Besed', emoji: '💬' },
  { phase: 4, title: 'Minutni Junak', emoji: '⏱️' },
  { phase: 11, title: 'Lovec Minut', emoji: '🎯' },
  { phase: 5, title: 'Vojaški Časovnik', emoji: '🌍' },
  { phase: 6, title: 'Digitalni Genij', emoji: '📱' },
  { phase: 7, title: 'Bralec Zgodb', emoji: '📖' },
  { phase: 12, title: 'Merilec Časa', emoji: '⏳' },
  { phase: 13, title: 'Kapitan Odhodov', emoji: '🛫' },
  { phase: 8, title: 'Doktor Časa', emoji: '🎓' },
  { phase: 9, title: 'Hitrostni Prvak', emoji: '⚡' },
];

/** What the child has to do, as one sentence: shown in parts on screen and read aloud whole. */
export const taskQuestion = (task: Task): string => {
  if (task.story) return task.story;
  if (task.mode === 'choose') return task.kind === 10 ? 'Kako povemo ta čas?' : 'Katera ura je to?';
  const time = task.kind === 10 ? spokenTime(task.target) : formatTime(task.target);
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

/** 1 dan, 2 dneva, 3 dni ... */
export const daysCounted = (n: number): string =>
  `${n} ${n % 100 === 1 ? 'dan' : n % 100 === 2 ? 'dneva' : 'dni'}`;
