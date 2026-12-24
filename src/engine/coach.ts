import { addMinutes, faceTime, minutesMoved, sameFace, type Hand, type Time } from './clockMath';
import { BACKWARD_PHASE, DURATION_PHASE, EXACT_PHASE, formatTime, MIXED_PHASE, shuffle, SPOKEN_PHASE, type Phase, type Task } from './gameEngine';
import { durationText, minutesText, spokenTime } from './slovenianTime';

/** What the child does in one step. Every step but "look" is checked before moving on. */
export type Action =
  | { type: 'look' }
  /** Tap a number on the clock face. */
  | { type: 'pick'; number: number }
  | { type: 'choose'; options: string[]; answer: string }
  /** Move only the minute hand; the hour may be anything. */
  | { type: 'minute'; minute: number; snap?: number }
  /** Move only the hour hand. */
  | { type: 'hour'; time: Time }
  /**
   * Turn the minute hand until this much time has passed; negative minutes go back in time.
   * With "untilTime" the child knows where to stop and finds out how long it takes.
   */
  | { type: 'advance'; start: Time; minutes: number; untilTime?: boolean };

export interface Step {
  say: string;
  /** Said after a wrong try; hands get a hint made from where they stand. */
  hint?: string;
  action: Action;
  /** Puts the clock to this time when the step begins. */
  time?: Time;
  /** The hand the step is about; the other one fades. */
  focus?: Hand;
  /** Paints the part of the circle the minute hand has passed. */
  arc?: boolean;
  minuteRing?: boolean;
  hourRing?: boolean;
}

/** A row of small steps that ends with a child who knows what to do next. */
export interface Guide {
  steps: Step[];
  finish: string;
}

const faceHour = (hour: number) => hour % 12 || 12;
const nextHour = (hour: number) => (hour % 12) + 1;

const lines = (n: number) => (n === 1 ? 'črtico' : n === 2 ? 'črtici' : 'črtice');

/** A wrong option that isn't the right one either, in a fixed order of preference. */
const optionsWith = (answer: string, others: string[]): string[] =>
  shuffle([answer, ...[...new Set(others)].filter(o => o !== answer).slice(0, 2)]);

const minuteSay = (minute: number): string => {
  switch (minute) {
    case 0: return 'Ko je polna ura, dolgi zeleni kazalec kaže naravnost gor, na 12. Zapelji ga tja!';
    case 15: return 'Zeleni kazalec naj prehodi četrt kroga, to je 15 minut. Zapelji ga do številke 3!';
    case 30: return 'Zeleni kazalec naj prehodi pol kroga, to je 30 minut. Zapelji ga do številke 6!';
    case 45: return 'Zeleni kazalec naj prehodi tri četrt kroga, to je 45 minut. Zapelji ga do številke 9!';
    default: return `Vsaka številka pomeni 5 minut. Vrti zeleni kazalec od 12 naprej, jaz pa štejem. Ustavi se pri ${minute}!`;
  }
};

const minuteSteps = (minute: number, now: Time): Step[] => {
  const base = { focus: 'minute', arc: true, minuteRing: true } as const;
  const fives = minute - (minute % 5);
  if (fives === minute) return [{ ...base, say: minuteSay(minute), action: { type: 'minute', minute } }];

  const extra = minute - fives;
  const exact: Step = {
    ...base,
    say: `Zdaj štej drobne črtice. Vsaka je 1 minuta. Od ${fives} zapelji še ${extra} ${lines(extra)} naprej, do ${minute}!`,
    action: { type: 'minute', minute, snap: 1 },
  };
  const isNear = now.minute - (now.minute % 5) === fives;
  return isNear ? [exact] : [{ ...base, say: minuteSay(fives), action: { type: 'minute', minute: fives } }, exact];
};

const hourStep = (time: Time): Step => {
  const hour = faceHour(time.hour);
  return {
    say: time.minute === 0
      ? `Kratki rdeči kazalec kaže ure. Postavi ga točno na ${hour}!`
      : `Ura je že čez ${hour}, ${nextHour(hour)} pa še ni. Zapelji rdeči kazalec med ${hour} in ${nextHour(hour)}!`,
    action: { type: 'hour', time },
    focus: 'hour',
  };
};

const QUARTER_WORDS: Record<number, string> = { 15: 'četrt', 30: 'pol', 45: 'tri četrt' };

/** Moving the hands: first what the words or the number mean, then one hand at a time. */
const setSteps = ({ kind, target }: Task, now: Time): Step[] => {
  const hour = faceHour(target.hour);
  const steps: Step[] = [];

  if (faceHour(now.hour) !== hour) {
    if (kind === 5) {
      steps.push({
        say: `${target.hour} je popoldanska ura. Poišči ${target.hour} na rdečem krogu okoli ure. Katera številka na uri stoji zraven? Tapni jo!`,
        hint: `Pomaga tudi račun: ${target.hour} − 12 = ${hour}.`,
        action: { type: 'pick', number: hour },
        hourRing: true,
      });
    } else if (kind === SPOKEN_PHASE && target.minute !== 0) {
      steps.push({
        say: `»${spokenTime(target)}« pomeni, da ${nextHour(hour)} šele prihaja. Od katere številke se je odpravil rdeči kazalec? Tapni jo!`,
        hint: `Katera številka je tik pred ${nextHour(hour)}?`,
        action: { type: 'pick', number: hour },
      });
    }
  }
  if (kind === SPOKEN_PHASE && target.minute !== 0 && now.minute !== target.minute) {
    const word = QUARTER_WORDS[target.minute];
    steps.push({
      say: `Koliko minut je ${word} ure?`,
      hint: 'Cela ura ima 60 minut. Predstavljaj si torto, razrezano na 4 enake kose po 15 minut.',
      action: { type: 'choose', options: ['15 minut', '30 minut', '45 minut'], answer: `${target.minute} minut` },
    });
  }
  if (now.minute !== target.minute) steps.push(...minuteSteps(target.minute, now));
  return [...steps, hourStep(target)]; // skipped when the hour is already right by then
};

const storySteps = ({ elapsed }: Task): Step[] => {
  if (!elapsed) return [];
  const { start, minutes } = elapsed;
  const startStr = formatTime(start);
  return [
    {
      say: 'Najprej poišči začetek. Katera ura je zapisana v nalogi?',
      hint: 'Še enkrat preberi nalogo zgoraj. Ura je zapisana z dvopičjem.',
      action: {
        type: 'choose',
        answer: startStr,
        options: optionsWith(startStr, [
          formatTime({ hour: start.hour + 1, minute: start.minute }),
          formatTime({ hour: start.hour, minute: (start.minute + 30) % 60 }),
        ]),
      },
    },
    {
      say: `Uro sem nastavila na ${startStr}. Zdaj vrti zeleni kazalec naprej, dokler ne mine ${minutesText(minutes)}${minutes === 60 ? '. To je cel krog!' : '!'}`,
      action: { type: 'advance', start, minutes },
      time: { hour: faceHour(start.hour), minute: start.minute },
      focus: 'minute',
      arc: true,
    },
  ];
};

/** How long it takes: first to the full hour, then on, and both parts together. */
const durationSteps = ({ elapsed }: Task): Step[] => {
  if (!elapsed) return [];
  const { start, minutes } = elapsed;
  const end = addMinutes(start, minutes);
  const toFullHour = (60 - start.minute) % 60;

  const stretch = (from: Time, length: number, say: string): Step => ({
    say,
    action: { type: 'advance', start: from, minutes: length, untilTime: true },
    time: faceTime(from),
    focus: 'minute',
    arc: true,
  });
  const intro = `Ura kaže začetek, ${formatTime(start)}. Vrti zeleni kazalec naprej`;

  const first = minutes > 60 && minutes % 60 !== 0 ? minutes - (minutes % 60)
    : minutes < 60 && toFullHour > 0 && toFullHour < minutes ? toFullHour
    : minutes;
  if (first === minutes) {
    return [stretch(start, minutes, `${intro} do konca, do ${formatTime(end)}. Jaz štejem minute!`)];
  }
  const rest = minutes - first;
  const middle = addMinutes(start, first);
  const total = durationText(minutes);
  return [
    stretch(start, first, first >= 60
      ? `${intro} za cel krog, do ${formatTime(middle)}. To je 1 ura!`
      : `${intro} do polne ure, do ${formatTime(middle)}. Jaz štejem minute!`),
    stretch(middle, rest, `To je ${durationText(first)}. Zdaj pa še od ${formatTime(middle)} do ${formatTime(end)}!`),
    {
      say: `${durationText(first)} in še ${durationText(rest)}. Koliko je to skupaj?`,
      hint: first >= 60 ? 'Cel krog je 1 ura. Minute samo dodaj zraven.' : `Seštej minute: ${first} + ${rest}.`,
      action: {
        type: 'choose',
        answer: total,
        options: optionsWith(total, [durationText(minutes + 10), durationText(minutes - 5)]),
      },
    },
  ];
};

/** When to begin: from the known time back. */
const backwardSteps = ({ elapsed }: Task): Step[] => {
  if (!elapsed) return [];
  const { start, minutes } = elapsed;
  const end = addMinutes(start, minutes);
  const endStr = formatTime(end);
  return [
    {
      say: 'Najprej poišči uro, ki jo že poznaš. Katera ura je zapisana v nalogi?',
      hint: 'Še enkrat preberi nalogo zgoraj. Ura je zapisana z dvopičjem.',
      action: {
        type: 'choose',
        answer: endStr,
        options: optionsWith(endStr, [
          formatTime({ hour: end.hour - 1, minute: end.minute }),
          formatTime({ hour: end.hour, minute: (end.minute + 30) % 60 }),
        ]),
      },
    },
    {
      say: `Uro sem nastavila na ${endStr}. Začetek je bil prej, zato vrti zeleni kazalec nazaj, dokler ne odšteješ ${minutesText(minutes)}${minutes === 60 ? '. To je cel krog!' : '!'}`,
      action: { type: 'advance', start: end, minutes: -minutes },
      time: faceTime(end),
      focus: 'minute',
      arc: true,
    },
  ];
};

/** Reading the clock: the hour hand, the minute hand, and only then the answer. */
const readSteps = ({ kind, target }: Task): Step[] => {
  const hour = faceHour(target.hour);
  const { minute } = target;
  const next = nextHour(hour);

  if (kind === SPOKEN_PHASE && minute !== 0) {
    return [
      {
        say: 'Ko povemo čas, povemo uro, ki šele prihaja. Kateri številki se bliža rdeči kazalec? Tapni jo na uri!',
        hint: `Rdeči kazalec je že šel mimo ${hour}. Katera številka pride zdaj?`,
        action: { type: 'pick', number: next },
        focus: 'hour',
      },
      {
        say: 'Zdaj poglej zeleni kazalec. Kolikšen del kroga je prehodil od 12 naprej?',
        hint: 'Četrt kroga je do 3, pol kroga do 6, tri četrt kroga pa do 9.',
        action: { type: 'choose', options: ['četrt', 'pol', 'tri četrt'], answer: QUARTER_WORDS[minute] },
        focus: 'minute',
        arc: true,
      },
    ];
  }

  const steps: Step[] = [{
    say: minute === 0
      ? 'Začniva s kratkim rdečim kazalcem. Na katero številko kaže? Tapni jo na uri!'
      : 'Začniva s kratkim rdečim kazalcem. Mimo katere številke je nazadnje šel? Tapni jo na uri!',
    hint: minute === 0
      ? 'Kratki rdeči kazalec kaže ure. Poglej, kam meri njegova konica.'
      : `Rdeči kazalec je med ${hour} in ${next}. Do ${next} še ni prišel.`,
    action: { type: 'pick', number: hour },
    focus: 'hour',
  }];
  if (kind === SPOKEN_PHASE) return steps;

  steps.push({
    say: 'Zdaj dolgi zeleni kazalec. Štej po 5 od 12 naprej: 5, 10, 15 ... Koliko minut kaže?',
    hint: minute === 0
      ? 'Zeleni kazalec je na 12. Nova ura se je šele začela, zato ni minila še nobena minuta.'
      : `Kaže na številko ${minute / 5}. Vsaka številka pomeni 5 minut.`,
    action: {
      type: 'choose',
      answer: `${minute}`,
      options: optionsWith(`${minute}`, [`${minute / 5 || 12}`, `${(minute + 5) % 60}`, `${(minute + 30) % 60}`]),
    },
    focus: 'minute',
    arc: true,
  });
  if (target.hour > 12) {
    steps.push({
      say: `Med odgovori so popoldanske ure, zato prištejemo 12. Koliko je ${hour} + 12?`,
      hint: `Poglej rdeči krog okoli ure. Kaj piše zraven številke ${hour}?`,
      action: {
        type: 'choose',
        answer: `${target.hour}`,
        options: optionsWith(`${target.hour}`, [`${target.hour - 1}`, `${hour + 10}`, `${target.hour + 1}`]),
      },
      hourRing: true,
    });
  }
  return steps;
};

/** Leads the child from what the clock shows now to the answer. */
export const helpGuide = (task: Task, now: Time): Guide => {
  if (task.kind === DURATION_PHASE) {
    return { steps: durationSteps(task), finish: 'Odlično! Zdaj veš, koliko časa mine. Izberi odgovor in pritisni Preveri!' };
  }
  if (task.mode === 'choose') {
    return { steps: readSteps(task), finish: 'Odlično! Zdaj veš vse. Izberi odgovor in pritisni Preveri!' };
  }
  return {
    steps: task.kind === BACKWARD_PHASE ? backwardSteps(task) : task.kind === 7 ? storySteps(task) : setSteps(task, now),
    finish: 'Odlično! Kazalca sta na pravem mestu. Pritisni Preveri!',
  };
};

/** A word about this very mistake, so that the child can try again alone. */
export const diagnose = (task: Task, answer: Time): string => {
  const { target } = task;
  const hour = faceHour(target.hour);
  const hourIsRight = faceHour(answer.hour) === hour;
  const minuteIsRight = answer.minute === target.minute;

  if (task.elapsed) {
    const { start, minutes } = task.elapsed;
    const end = addMinutes(start, minutes);
    if (task.kind === DURATION_PHASE) {
      const chosen = minutesMoved(start, answer);
      return `Mine ${chosen > minutes ? 'manj' : 'več'} kot ${durationText(chosen)}. Zavrti uro do ${formatTime(end)} in preštej!`;
    }
    if (task.kind === BACKWARD_PHASE) {
      if (sameFace(answer, end)) return `To je ura iz naloge. Začetek je bil ${minutesText(minutes)} prej.`;
      if (sameFace(answer, addMinutes(end, minutes))) return 'To je čas naprej. Tokrat ga moraš šteti nazaj!';
      return `Začni pri ${formatTime(end)} in zavrti zeleni kazalec za ${minutesText(minutes)} nazaj.`;
    }
    if (sameFace(answer, start)) return `To je začetek. Kaj pa kaže ura, ko mine še ${minutesText(minutes)}?`;
    return `Začni pri ${formatTime(start)} in zavrti zeleni kazalec za ${minutesText(minutes)} naprej.`;
  }
  const readsSwapped =
    answer.minute === (hour * 5) % 60 && faceHour(answer.hour) === (Math.floor(target.minute / 5) || 12);
  if (!hourIsRight && !minuteIsRight && readsSwapped) {
    return 'Kazalca sta se ti zamenjala! Kratki rdeči kaže ure, dolgi zeleni pa minute.';
  }
  if (task.kind === SPOKEN_PHASE && minuteIsRight && target.minute !== 0 && faceHour(answer.hour) === nextHour(hour)) {
    return task.mode === 'set'
      ? `Skoraj! ${nextHour(hour)} šele prihaja. Rdeči kazalec je še na poti do tja.`
      : 'Skoraj! Povemo uro, ki šele prihaja. Kateri številki se bliža rdeči kazalec?';
  }
  if (minuteIsRight) {
    return task.mode === 'set'
      ? 'Zeleni kazalec je odličen! Popravi še rdečega, ki kaže ure.'
      : 'Minute so prav! Še enkrat poglej rdeči kazalec, ki kaže ure.';
  }
  if (hourIsRight) {
    return task.mode === 'set'
      ? 'Ura je prava! Popravi še zeleni kazalec, ki kaže minute.'
      : 'Ura je prava! Še enkrat preštej minute pri zelenem kazalcu.';
  }
  return 'Nič hudega! Kratki rdeči kazalec kaže ure, dolgi zeleni pa minute.';
};

/** Whether the hands already stand as the step wants. */
export const handsDone = (action: Action, time: Time): boolean => {
  switch (action.type) {
    case 'minute': return time.minute === action.minute;
    case 'hour': return sameFace(time, action.time);
    case 'advance': return minutesMoved(action.start, time) === action.minutes;
    default: return false;
  }
};

/** What to do with the hand from where it stands now. */
export const handHint = (action: Action, time: Time): string => {
  switch (action.type) {
    case 'minute':
      if (action.minute === 0) return `Zdaj kaže ${minutesText(time.minute)}. Zapelji ga čisto gor, na 12.`;
      return `Zdaj kaže ${minutesText(time.minute)}. Zapelji ga še malo ${time.minute < action.minute ? 'naprej' : 'nazaj'}, do ${action.minute}.`;
    case 'hour': {
      const hour = faceHour(action.time.hour);
      return action.time.minute === 0
        ? `Zdaj je pri ${faceHour(time.hour)}. Zapelji ga na ${hour}.`
        : `Zdaj je med ${faceHour(time.hour)} in ${nextHour(time.hour)}. Zapelji ga med ${hour} in ${nextHour(hour)}.`;
    }
    case 'advance': {
      const moved = minutesMoved(action.start, time);
      if (action.minutes < 0) {
        const goal = -action.minutes;
        if (moved > 0) return 'Tokrat štejemo nazaj! Vrti kazalec v drugo smer.';
        return -moved < goal
          ? `To je ${minutesText(-moved)} nazaj. Vrti še malo nazaj, do ${goal}.`
          : `To je že ${minutesText(-moved)} nazaj. Zavrti malo naprej, do ${goal}.`;
      }
      if (moved >= 0 && action.untilTime) {
        const goal = formatTime(addMinutes(action.start, action.minutes));
        return `Zdaj je ${formatTime(addMinutes(action.start, moved))}. ${moved < action.minutes ? 'Vrti še malo naprej' : 'Zavrti malo nazaj'}, do ${goal}.`;
      }
      if (moved < 0) return 'Čas teče naprej! Vrti kazalec v drugo smer.';
      return moved < action.minutes
        ? `Minilo je ${minutesText(moved)}. Vrti še malo naprej, do ${action.minutes}.`
        : `Minilo je že ${minutesText(moved)}. Zavrti malo nazaj, do ${action.minutes}.`;
    }
    default: return '';
  }
};

const look = (say: string, time: Time, more: Partial<Step> = {}): Step => ({ say, time, action: { type: 'look' }, ...more });
const at = (hour: number, minute: number): Time => ({ hour, minute });

/** Short lessons: Tika shows something, then the child does it. */
const LESSONS: Partial<Record<Phase, () => Guide>> = {
  1: () => ({
    steps: [
      look('Živijo, jaz sem Tika! Pokazala ti bom vse skrivnosti ure. Kratki rdeči kazalec kaže ure.', at(3, 0), { focus: 'hour' }),
      {
        say: 'Na katero številko kaže rdeči kazalec? Tapni jo na uri!',
        hint: 'Poglej, kam meri konica kratkega rdečega kazalca.',
        action: { type: 'pick', number: 3 }, focus: 'hour',
      },
      look('Dolgi zeleni kazalec kaže minute. Ko je na 12, je polna ura. Ura je torej 3:00!', at(3, 0), { focus: 'minute' }),
      { say: 'Zdaj pa ti! Primi rdeči kazalec in ga zapelji na 5.', time: at(3, 0), action: { type: 'hour', time: at(5, 0) }, focus: 'hour' },
    ],
    finish: 'Bravo, ura je 5! Zdaj pa na prvo nalogo.',
  }),
  2: () => ({
    steps: [
      look('Zeleni kazalec je prehodil pol kroga, od 12 do 6. To je pol ure ali 30 minut.', at(3, 30), { focus: 'minute', arc: true }),
      {
        say: 'Zdaj ti! Ura je 7. Zapelji zeleni kazalec na 6 in opazuj, kaj naredi rdeči.',
        time: at(7, 0), action: { type: 'minute', minute: 30 }, arc: true,
      },
      look('Vidiš? Rdeči kazalec se je premaknil na sredino med 7 in 8. Ura je 7:30.', at(7, 30), { focus: 'hour' }),
    ],
    finish: 'Zdaj poznaš polovične ure. Gremo!',
  }),
  3: () => ({
    steps: [
      {
        say: 'Uro razrežemo kot torto na 4 enake kose. Zapelji zeleni kazalec do 3 in dobiš prvi kos!',
        time: at(2, 0), action: { type: 'minute', minute: 15 }, focus: 'minute', arc: true, minuteRing: true,
      },
      look('To je četrt ure ali 15 minut. Ura je 2:15.', at(2, 15), { focus: 'minute', arc: true, minuteRing: true }),
      {
        say: 'Zdaj zapelji zeleni kazalec do 9. Koliko kosov torte bo to?',
        action: { type: 'minute', minute: 45 }, focus: 'minute', arc: true, minuteRing: true,
      },
      look('Trije kosi! To so tri četrt ure ali 45 minut. Ura je 2:45, rdeči kazalec pa je že skoraj pri 3.', at(2, 45), { arc: true, minuteRing: true }),
    ],
    finish: 'Zdaj poznaš četrtinke. Gremo!',
  }),
  [SPOKEN_PHASE]: () => ({
    steps: [
      look('Čas lahko povemo tudi z besedami. Ura je 3:15. Rdeči kazalec gre proti 4, zato rečemo »četrt na štiri«.', at(3, 15), { arc: true }),
      look('Ura je 3:30. Do štirih je še pol ure, zato rečemo »pol štirih«.', at(3, 30), { arc: true }),
      look('Ura je 3:45. Do štirih manjka samo še malo, zato rečemo »tri četrt na štiri«.', at(3, 45), { arc: true }),
      {
        say: 'Zdaj ti! Kako povemo ta čas?',
        hint: 'Povemo uro, ki šele prihaja. Rdeči kazalec gre proti 7.',
        time: at(6, 30), arc: true,
        action: { type: 'choose', options: ['pol šestih', 'pol sedmih'], answer: 'pol sedmih' },
      },
    ],
    finish: 'Tako je! Vedno povemo uro, ki šele prihaja. Gremo!',
  }),
  4: () => ({
    steps: [
      {
        say: 'Od številke do številke mine 5 minut. Zapelji zeleni kazalec do 4 in glej, kako štejem!',
        time: at(1, 0), action: { type: 'minute', minute: 20 }, focus: 'minute', arc: true, minuteRing: true,
      },
      {
        say: '5, 10, 15, 20! Zdaj pa ti preštej. Koliko minut kaže zeleni kazalec?',
        hint: 'Kaže na 7. Štej po 5: 5, 10, 15, 20, 25, 30 ... in še enkrat 5.',
        time: at(1, 35), action: { type: 'choose', options: ['7', '30', '35'], answer: '35' }, focus: 'minute', arc: true,
      },
    ],
    finish: 'Odlično šteješ! Zeleni krog z minutami lahko vklopiš ali izklopiš z gumbom »min«.',
  }),
  [EXACT_PHASE]: () => ({
    steps: [
      {
        say: 'Med številkami so drobne črtice. Vsaka je 1 minuta. Najprej zapelji zeleni kazalec do 25!',
        time: at(10, 0), action: { type: 'minute', minute: 25 }, focus: 'minute', arc: true, minuteRing: true,
      },
      {
        say: 'Zdaj pa še 3 črtice naprej: 26, 27, 28!',
        action: { type: 'minute', minute: 28, snap: 1 }, focus: 'minute', arc: true, minuteRing: true,
      },
    ],
    finish: 'Ura je 10:28. Najprej štej po 5, nato še črtice. Gremo!',
  }),
  5: () => ({
    steps: [
      look('Dan ima 24 ur, na uri pa je samo 12 številk. Popoldne zato štejemo naprej: 13, 14, 15 ... Poglej rdeči krog!', at(1, 0), { hourRing: true }),
      {
        say: 'Poišči 15 na rdečem krogu. Katera številka na uri stoji zraven? Tapni jo!',
        hint: '15 je pri isti številki kot 3 popoldne: 15 − 12 = 3.',
        action: { type: 'pick', number: 3 }, hourRing: true,
      },
      {
        say: 'Tako je, 15 je 3 popoldne! Zdaj nastavi rdeči kazalec na 17:00.',
        time: at(3, 0), action: { type: 'hour', time: at(17, 0) }, focus: 'hour', hourRing: true,
      },
    ],
    finish: 'Bravo! Rdeči krog lahko vklopiš ali izklopiš z gumbom »24h«.',
  }),
  6: () => ({
    steps: [
      look('Na digitalni uri so najprej ure, nato dvopičje in minute. Ta ura kaže 04:20.', at(4, 20), { arc: true }),
      {
        say: 'Preberi novo uro! Mimo katere številke je nazadnje šel rdeči kazalec? Tapni jo!',
        hint: 'Rdeči kazalec je med 8 in 9. Do 9 še ni prišel.',
        time: at(8, 10), action: { type: 'pick', number: 8 }, focus: 'hour',
      },
      {
        say: 'Zdaj zeleni kazalec. Koliko minut kaže?',
        hint: 'Kaže na številko 2. Vsaka številka pomeni 5 minut.',
        action: { type: 'choose', options: ['02', '10', '20'], answer: '10' }, focus: 'minute', arc: true,
      },
    ],
    finish: 'Ura je 08:10. Najprej ure, nato minute. Gremo!',
  }),
  7: () => ({
    steps: [
      look('Film se začne ob 4:15 in traja 30 minut. Kdaj se konča? Najprej nastavimo začetek, 4:15.', at(4, 15)),
      {
        say: 'Zdaj vrti zeleni kazalec naprej, dokler ne mine 30 minut!',
        time: at(4, 15), action: { type: 'advance', start: at(4, 15), minutes: 30 }, focus: 'minute', arc: true,
      },
    ],
    finish: 'Film se konča ob 4:45. Začetek, potem naprej. Gremo!',
  }),
  [DURATION_PHASE]: () => ({
    steps: [
      {
        say: 'Koliko časa mine od 4:00 do 4:20? Zavrti zeleni kazalec naprej do 4:20, jaz pa štejem!',
        time: at(4, 0), action: { type: 'advance', start: at(4, 0), minutes: 20, untilTime: true }, focus: 'minute', arc: true,
      },
      look('Minilo je 20 minut. Pobarvani del ure kaže, koliko časa je minilo.', at(4, 20), { arc: true }),
      {
        say: 'Zdaj pa od 4:50 do 5:10. Najprej zavrti do polne ure, do 5:00!',
        time: at(4, 50), action: { type: 'advance', start: at(4, 50), minutes: 10, untilTime: true }, focus: 'minute', arc: true,
      },
      {
        say: 'To je 10 minut. Zdaj pa še od 5:00 do 5:10!',
        time: at(5, 0), action: { type: 'advance', start: at(5, 0), minutes: 10, untilTime: true }, focus: 'minute', arc: true,
      },
      {
        say: '10 minut in še 10 minut. Koliko je to skupaj?',
        hint: 'Seštej minute: 10 + 10.',
        action: { type: 'choose', options: ['10 minut', '20 minut', '60 minut'], answer: '20 minut' },
      },
    ],
    finish: 'Bravo! Tudi pri nalogi lahko vrtiš zeleni kazalec in šteješ.',
  }),
  [BACKWARD_PHASE]: () => ({
    steps: [
      look('Avtobus pelje ob 8:00, do postaje pa potrebuješ 15 minut. Od doma moraš torej prej!', at(8, 0)),
      {
        say: 'Zavrti zeleni kazalec nazaj, dokler ne odšteješ 15 minut!',
        time: at(8, 0), action: { type: 'advance', start: at(8, 0), minutes: -15 }, focus: 'minute', arc: true,
      },
      look('Ura je 7:45. Takrat moraš od doma, da avtobus ujameš.', at(7, 45)),
    ],
    finish: 'Zdaj znaš šteti čas nazaj. Gremo!',
  }),
  [MIXED_PHASE]: () => ({
    steps: [look('Tukaj so pomešane vse naloge. Dobro preberi vsako, in če se zatakne, me pokliči!', at(10, 10))],
    finish: 'Srečno!',
  }),
};

export const lessonGuide = (phase: Phase): Guide | null => LESSONS[phase]?.() ?? null;
