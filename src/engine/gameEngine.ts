import { addMinutes, faceTime, sameFace, type Time } from './clockMath';
import { DAY_EVENTS, dayPart, eventTime, type Routine } from './routine';
import { durationText, spokenTime } from './slovenianTime';

/** Saved in profiles, so existing numbers must never change meaning. New phases get new numbers. */
export type Phase = 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9 | 10 | 11 | 12 | 13;

export const SPOKEN_PHASE: Phase = 10;
export const EXACT_PHASE: Phase = 11;
export const DURATION_PHASE: Phase = 12;
export const BACKWARD_PHASE: Phase = 13;
export const MIXED_PHASE: Phase = 8;
export const SPEEDRUN_PHASE: Phase = 9;

/** Every phase in the order children meet it; the stage number on screen is the place in this list. */
export const PHASES: readonly Phase[] = [1, 2, 3, SPOKEN_PHASE, 4, EXACT_PHASE, 5, 6, 7, DURATION_PHASE, BACKWARD_PHASE, MIXED_PHASE, SPEEDRUN_PHASE];

/** Phases with an exercise of their own. */
const EXERCISES: readonly Phase[] = PHASES.filter(p => p !== MIXED_PHASE && p !== SPEEDRUN_PHASE);

/** Phases that ask with a word problem. */
export const STORY_PHASES: readonly Phase[] = [7, DURATION_PHASE, BACKWARD_PHASE];

export const stageNumber = (phase: Phase): number => PHASES.indexOf(phase) + 1;

export const isUnlocked = (phase: Phase, maxUnlockedPhase: Phase): boolean =>
  stageNumber(phase) <= stageNumber(maxUnlockedPhase);

/** Correct answers needed on a phase to unlock the next one. */
export const WINS_TO_UNLOCK: Record<Phase, number> = {
  1: 5, 2: 5, 3: 5, 4: 5, 5: 10, 6: 5, 7: 5, 8: 5, 9: 0, 10: 8, 11: 5, 12: 5, 13: 5,
};

export interface Option {
  /** For a duration this is the time when it would be over. */
  time: Time;
  label: string;
}

/** A stretch of time in a word problem. */
export interface Elapsed {
  start: Time;
  minutes: number;
}

/** An event from the child's day that gives a plain task a meaning. */
export interface Scene {
  emoji: string;
  text: string;
  /** "zjutraj", "zvečer" ...; empty with the 24-hour format, where the number already tells. */
  part: string;
}

export interface Task {
  /** The kind of exercise shown; on mixed phases it differs from the chosen phase. */
  kind: Phase;
  /** Move the hands, or read the clock and choose an answer. */
  mode: 'set' | 'choose';
  target: Time;
  /** Where the hands stand when the task begins. */
  start: Time;
  /** Answers to choose from; empty when setting the hands. */
  options: Option[];
  /** Word problem, on story phases only. */
  story: string;
  /** What the word problem tells: when it starts and how many minutes pass. */
  elapsed: Elapsed | null;
  scene: Scene | null;
  /** The child got this one wrong before. */
  isReview: boolean;
}

/** A task that was answered wrong and should come back. */
export interface ReviewItem extends Time {
  kind: Phase;
}

const REVIEW_CHANCE = 0.4;
const SCENE_CHANCE = 0.3;

const randomInt = (n: number) => Math.floor(Math.random() * n);
export const pick = <T,>(items: readonly T[]): T => items[randomInt(items.length)];

export const shuffle = <T,>(items: readonly T[]): T[] => {
  const result = [...items];
  for (let i = result.length - 1; i > 0; i--) {
    const j = randomInt(i + 1);
    [result[i], result[j]] = [result[j], result[i]];
  }
  return result;
};

const everyFiveMinutes = Array.from({ length: 12 }, (_, i) => i * 5);
const QUARTERS = [0, 15, 30, 45];

export const generateTimeForPhase = (phase: Phase): Time => {
  const hour = randomInt(12) + 1;

  switch (phase) {
    case 1:
      return { hour, minute: 0 };
    case 2:
      return { hour, minute: 30 };
    case 3:
      return { hour, minute: pick([15, 45]) };
    case 5: // 24-hour format, 13-23
      return { hour: randomInt(11) + 13, minute: pick(everyFiveMinutes) };
    case 6: // reading the clock, afternoon hours included
      return {
        hour: hour !== 12 && Math.random() > 0.5 ? hour + 12 : hour,
        minute: pick(everyFiveMinutes),
      };
    case SPOKEN_PHASE:
      return { hour, minute: pick(QUARTERS) };
    case EXACT_PHASE:
      return { hour, minute: randomInt(12) * 5 + randomInt(4) + 1 };
    default:
      return { hour, minute: pick(everyFiveMinutes) };
  }
};

/** Whether a saved item is something this kind of exercise could really ask. */
export const isValidReview = ({ kind, hour, minute }: ReviewItem): boolean => {
  if (!EXERCISES.includes(kind) || !Number.isInteger(hour) || !Number.isInteger(minute)) return false;
  if (hour < 1 || hour > 23 || minute < 0 || minute > 59) return false;
  if (kind === EXACT_PHASE) return true;
  return minute % (kind === SPOKEN_PHASE || kind === 7 ? 15 : 5) === 0
    && (kind === 7 || !STORY_PHASES.includes(kind) || (hour >= 7 && hour <= 19));
};

/** During the day, so that no story passes midnight. */
const generateStoryTarget = (kind: Phase): Time => {
  if (kind === 7) return { hour: randomInt(10) + 8, minute: pick(QUARTERS) };
  return { hour: randomInt(11) + 9, minute: pick(everyFiveMinutes) };
};

type Story = Pick<Task, 'story' | 'elapsed'>;

/** The target is when it ends; the answer is how long it took. */
const durationStory = (target: Time): Story => {
  const minutes = pick([10, 15, 20, 25, 30, 35, 40, 45, 50, 60, 75, 90, 120]);
  const start = addMinutes(target, -minutes);
  const from = formatTime(start);
  const to = formatTime(target);
  const story = pick([
    `Koliko časa mine od ${from} do ${to}?`,
    `Vlak odpelje ob ${from} in prispe ob ${to}. Koliko časa traja vožnja?`,
    `Trening se začne ob ${from} in konča ob ${to}. Koliko časa traja?`,
    `Na igrišče prideš ob ${from}, domov greš ob ${to}. Koliko časa se igraš?`,
    `Od doma greš ob ${from}, k babici prideš ob ${to}. Koliko časa traja pot?`,
    `Risanka se začne ob ${from} in konča ob ${to}. Koliko časa traja?`,
  ]);
  return { story, elapsed: { start, minutes } };
};

/** The target is when to begin, so that everything is done by a known time. */
const backwardStory = (target: Time): Story => {
  const minutes = pick([10, 15, 20, 25, 30, 40, 45, 60]);
  const end = formatTime(addMinutes(target, minutes));
  const story = pick([
    `Vlak pelje ob ${end}. Do postaje potrebuješ ${minutes} minut. Kdaj moraš od doma?`,
    `Trening se začne ob ${end}. Pot traja ${minutes} minut. Kdaj moraš od doma?`,
    `Zabava se začne ob ${end}. Do prijatelja potrebuješ ${minutes} minut. Kdaj moraš od doma?`,
    `Jedli bomo ob ${end}. Kuhanje traja ${minutes} minut. Kdaj moramo začeti kuhati?`,
    `Film se je končal ob ${end}. Trajal je ${minutes} minut. Kdaj se je začel?`,
    `K babici prideš ob ${end}. Vožnja traja ${minutes} minut. Kdaj se začne?`,
  ]);
  return { story, elapsed: { start: target, minutes } };
};

/** A word problem whose answer is the given time. */
const forwardStory = (target: Time): Story => {
  const duration = pick([15, 30, 45, 60]);
  const start = addMinutes(target, -duration);
  const startStr = formatTime(start);

  const story = pick([
    `Pouk se začne ob ${startStr} in traja ${duration} minut. Nastavi kazalce na konec pouka!`,
    `Zdaj je ${startStr}. Čez ${duration} minut greš na bajramsko veselico. Ob kateri uri moraš iti?`,
    `Na avtobus čakaš ob ${startStr}. Vožnja traja ${duration} minut. Ob kateri uri prispeš na cilj?`,
    `Tvoja najljubša risanka se začne ob ${startStr}. Če traja ${duration} minut, kdaj se risanka konča?`,
    `Test peke piškotov se začne ob ${startStr}. Pečica mora biti prižgana ${duration} minut. Kdaj poberemo piškote ven?`,
    `Zdravnik te čaka ob ${startStr}. Čakanje traja ${duration} minut. Kdaj te zdravnik pokliče?`,
    `Telovadba se začne ob ${startStr} in traja ${duration} minut. Ob kateri uri se konča?`,
    `Zdaj je ${startStr}. Čez ${duration} minut imaš uro plavanja. Kdaj moraš oditi?`,
    `Film se začne ob ${startStr} in traja ${duration} minut. Kdaj se konča?`,
    `Prijatelj te čaka ob ${startStr}. Skupaj se igrata ${duration} minut. Kdaj se poslovita?`,
  ]);
  return { story, elapsed: { start, minutes: duration } };
};

const generateStory = (kind: Phase, target: Time): Story => {
  switch (kind) {
    case 7: return forwardStory(target);
    case DURATION_PHASE: return durationStory(target);
    case BACKWARD_PHASE: return backwardStory(target);
    default: return { story: '', elapsed: null };
  }
};

/** Next or previous hour within the same half of the day (1-12 or 13-23). */
export const neighbourHour = (hour: number): number => {
  const step = pick([1, -1]);
  return hour > 12
    ? ((hour - 13 + step + 11) % 11) + 13
    : ((hour - 1 + step + 12) % 12) + 1;
};

/** What a child reads after mixing up the two hands, or null if that isn't a usable answer. */
const swapHands = ({ hour, minute }: Time): Time | null => {
  const swappedHour = minute / 5 || 12;
  if (swappedHour === (hour % 12 || 12)) return null;
  if (hour > 12 && swappedHour === 12) return null;
  return { hour: hour > 12 ? swappedHour + 12 : swappedHour, minute: (hour % 12) * 5 };
};

/**
 * Two hours combined with two minutes. Every hour and every minute appears twice,
 * so the options alone don't give the answer away. The wrong values come from real
 * mistakes: swapped hands, a neighbouring hour, a miscounted minute hand.
 */
export const combineOptions = (correct: Time, wrong: Time): Time[] =>
  shuffle([
    { ...correct },
    { hour: correct.hour, minute: wrong.minute },
    { hour: wrong.hour, minute: correct.minute },
    wrong,
  ]);

export const generateDigitalOptions = (correct: Time): Time[] =>
  combineOptions(correct, (Math.random() < 0.5 ? swapHands(correct) : null) ?? {
    hour: neighbourHour(correct.hour),
    minute: (correct.minute + pick([5, -5, 10, -10, 15, -15, 30]) + 60) % 60,
  });

/** For example: četrt na štiri, četrt na tri, tri četrt na štiri, tri četrt na tri. */
export const generateSpokenOptions = (correct: Time): Time[] =>
  combineOptions(correct, {
    hour: neighbourHour(correct.hour),
    minute: pick(QUARTERS.filter(m => m !== correct.minute)),
  });

/**
 * Four durations. The wrong ones come from real mistakes: subtracting as if an hour had
 * 100 minutes, looking only at the minutes, losing an hour, miscounting by a number or two.
 */
export const generateDurationOptions = ({ start, minutes }: Elapsed): number[] => {
  const end = addMinutes(start, minutes);
  const isUsable = (n: number) => n !== minutes && n >= 5 && n <= 180;
  const mistakes = shuffle([
    end.hour * 100 + end.minute - (start.hour * 100 + start.minute),
    Math.abs(end.minute - start.minute),
    minutes + 60,
    minutes - 60,
  ].filter(isUsable)).slice(0, 2);
  const nearby = shuffle([-15, -10, -5, 5, 10, 15].map(n => minutes + n).filter(isUsable));
  return shuffle([minutes, ...[...new Set([...mistakes, ...nearby])].slice(0, 3)]);
};

/** A full hour that differs from the target hour, so no task begins already solved. */
const generateStart = (target: Time): Time => {
  const offset = randomInt(11) + 1;
  return { hour: ((target.hour + offset - 1) % 12) + 1, minute: 0 };
};

const buildTask = (kind: Phase, target: Time, isReview: boolean, scene: Scene | null = null): Task => {
  const story = generateStory(kind, target);
  const mode = kind === 6 || kind === DURATION_PHASE || (kind === SPOKEN_PHASE && !scene && Math.random() < 0.5) ? 'choose' : 'set';

  let options: Option[] = [];
  if (story.elapsed && kind === DURATION_PHASE) {
    const { start } = story.elapsed;
    options = generateDurationOptions(story.elapsed)
      .map(minutes => ({ time: addMinutes(start, minutes), label: durationText(minutes) }));
  } else if (mode === 'choose') {
    options = kind === SPOKEN_PHASE
      ? generateSpokenOptions(target).map(time => ({ time, label: spokenTime(time) }))
      : generateDigitalOptions(target).map(time => ({ time, label: formatDigital(time) }));
  }

  return {
    kind,
    mode,
    target,
    // The child can turn the clock on from the beginning and count
    start: story.elapsed && kind === DURATION_PHASE ? faceTime(story.elapsed.start) : generateStart(target),
    options,
    ...story,
    scene,
    isReview,
  };
};

const generateTarget = (kind: Phase): Time =>
  STORY_PHASES.includes(kind) ? generateStoryTarget(kind) : generateTimeForPhase(kind);

/** Minutes each kind of exercise can ask for; kinds without an entry have no events. */
const SCENE_MINUTES: Partial<Record<Phase, (minute: number) => boolean>> = {
  1: m => m === 0,
  2: m => m === 30,
  3: m => m === 15 || m === 45,
  4: m => m % 5 === 0,
  5: m => m % 5 === 0,
  [SPOKEN_PHASE]: m => m % 15 === 0,
  [EXACT_PHASE]: m => m % 5 !== 0,
};

/** Events of the child's day that suit this kind of exercise. */
export const sceneTasks = (kind: Phase, routine: Routine): { target: Time; scene: Scene }[] =>
  DAY_EVENTS.flatMap(({ id, emoji, text }) => {
    const time = eventTime(routine, id);
    if (!time || !SCENE_MINUTES[kind]?.(time.minute)) return [];
    if (kind === 5) return time.hour > 12 ? [{ target: time, scene: { emoji, text, part: '' } }] : [];
    return [{
      target: { hour: time.hour % 12 || 12, minute: time.minute },
      scene: { emoji, text, part: dayPart(time.hour) },
    }];
  });

interface TaskContext {
  /** Tasks answered wrong earlier; they come back more often. */
  review?: readonly ReviewItem[];
  /** Given when some tasks should come from the child's day. */
  routine?: Routine;
  /** The task just finished, so it isn't repeated right away. */
  previous?: Task;
}

export const createTask = (phase: Phase, { review = [], routine, previous }: TaskContext = {}): Task => {
  const isRepeat = (kind: Phase, time: Time) =>
    previous !== undefined && previous.kind === kind && sameFace(previous.target, time);

  let kinds: readonly Phase[] = [phase];
  let due: ReviewItem[] = [];
  if (phase === SPEEDRUN_PHASE) {
    const tooSlow: readonly Phase[] = [EXACT_PHASE, DURATION_PHASE, BACKWARD_PHASE];
    kinds = EXERCISES.filter(k => !tooSlow.includes(k));
  } else {
    if (phase === MIXED_PHASE) kinds = EXERCISES;
    due = review.filter(item => kinds.includes(item.kind) && !isRepeat(item.kind, item));
  }

  if (due.length > 0 && Math.random() < REVIEW_CHANCE) {
    const { kind, hour, minute } = pick(due);
    return buildTask(kind, { hour, minute }, true);
  }

  const kind = pick(kinds);
  if (routine && phase !== SPEEDRUN_PHASE && Math.random() < SCENE_CHANCE) {
    const scenes = sceneTasks(kind, routine).filter(s => !isRepeat(kind, s.target));
    if (scenes.length > 0) {
      const { target, scene } = pick(scenes);
      return buildTask(kind, target, false, scene);
    }
  }

  let target = generateTarget(kind);
  while (isRepeat(kind, target)) target = generateTarget(kind);
  return buildTask(kind, target, false);
};

/** Setting the hands is judged by the face; a digital answer must match exactly. */
export const isCorrect = (task: Task, answer: Time): boolean =>
  task.mode === 'choose'
    ? answer.hour === task.target.hour && answer.minute === task.target.minute
    : sameFace(answer, task.target);

/** What a child sees after a right answer: the time in words, or how long it took. */
export const spokenAnswer = ({ kind, target, elapsed }: Task): string =>
  kind === DURATION_PHASE && elapsed ? durationText(elapsed.minutes) : spokenTime(target);

export const formatTime = ({ hour, minute }: Time): string =>
  `${hour}:${minute.toString().padStart(2, '0')}`;

export const formatDigital = (time: Time): string => formatTime(time).padStart(5, '0');
