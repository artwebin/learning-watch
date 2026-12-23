import { formatTime, type Phase, type Task } from './engine/gameEngine';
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
};

export const PHASE_HINTS: Record<Phase, string> = {
  1: 'Pri polnih urah je dolgi (zeleni) kazalec vedno na številki 12! Kratki (rdeči) kazalec pa vedno kaže točno na številko ure, ki jo iščemo.',
  2: 'Pri polovičnih urah je dolgi (zeleni) kazalec vedno na številki 6, kar pomeni 30 minut. Kratki (rdeči) kazalec pa mora biti vedno na sredini med dvema urama!',
  3: 'Četrtinke pomenijo 15 ali 45 minut. Če je 15 minut, je zeleni kazalec obrnjen na 3. Če je 45 minut, pa na 9!',
  4: 'Vsaka številka na uri pomeni 5 minut: 1 je 5 minut, 2 je 10 minut, 3 je 15 minut ... Poglej, kam mora kazati dolgi (zeleni) kazalec, in štej po 5!',
  5: '24-urni format je preprost: Uram popoldne preprosto prištej 12! (Primer: 2 popoldne = 2 + 12 = 14:00, 5 popoldne = 5 + 12 = 17:00).',
  6: 'Najprej poglej, kam točno kaže rdeči kazalec za uro. Nato poglej, na kateri številki je zeleni kazalec in to številko pomnoži s 5 za minute!',
  7: 'Pri besedilni nalogi najprej poišči, ob kateri uri se dogodek začne. Nato na uri prištej še minute, kolikor dogodek traja.',
  8: 'To je mešana faza, zato dobro preberi navodila zgoraj! Včasih je treba prebrati uro, včasih nastaviti kazalce ali rešiti uganko.',
  9: 'Reši čim več mešanih nalog v 60 sekundah!',
  10: 'Vedno povemo uro, ki šele prihaja! Četrt na štiri je 3:15, pol štirih je 3:30, tri četrt na štiri pa je 3:45.',
  11: 'Najprej štej po 5 do zadnje številke pred zelenim kazalcem. Nato za vsako črtico naprej prištej še 1 minuto!',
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
  { phase: 8, title: 'Doktor Časa', emoji: '🎓' },
  { phase: 9, title: 'Hitrostni Prvak', emoji: '⚡' },
];

/** What the child has to do, as one sentence: shown in parts on screen and read aloud whole. */
export const taskQuestion = (task: Task): string => {
  if (task.kind === 7) return task.story;
  if (task.mode === 'choose') return task.kind === 10 ? 'Kako povemo ta čas?' : 'Katera ura je to?';
  const time = task.kind === 10 ? spokenTime(task.target) : formatTime(task.target);
  return task.scene
    ? `${task.scene.text} Nastavi uro na: ${time} ${task.scene.part}`.trim()
    : `Nastavi uro na: ${time}`;
};

/** 1 dan, 2 dneva, 3 dni ... */
export const daysCounted = (n: number): string =>
  `${n} ${n % 100 === 1 ? 'dan' : n % 100 === 2 ? 'dneva' : 'dni'}`;
