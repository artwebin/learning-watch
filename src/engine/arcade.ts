import { addMinutes, faceTime, minutesMoved, sameFace, type Hand, type Time } from './clockMath';
import {
  BACKWARD_PHASE, combineOptions, DURATION_PHASE, EXACT_PHASE, formatTime, generateDigitalOptions, generateSpokenOptions,
  generateTimeForPhase, isUnlocked, isValidReview, neighbourHour, pick, PHASES, shuffle, SPOKEN_PHASE, stageNumber,
  type Phase, type ReviewItem, type Task,
} from './gameEngine';
import { clearMistake, countCorrect, isPhaseFinished, recordFirstAnswer, recordMistake, type Progress } from './progress';
import { weakSkills } from './report';
import { minutesText, spokenTime } from './slovenianTime';

/** Games that give stars: one for every task solved at the first try. */
export type StarGame = 'balloons' | 'workshop' | 'railway' | 'bakery';

/** The stage a child has to reach, so that every game asks only what was already learned. */
export const OPENS_AT: Record<StarGame, Phase> = { balloons: 2, workshop: 3, railway: 6, bakery: DURATION_PHASE };

export const isStarGame = (id: string): id is StarGame => id in OPENS_AT;

export const isGameOpen = (game: StarGame, progress: Progress): boolean =>
  isUnlocked(OPENS_AT[game], progress.maxUnlockedPhase);

/** Stages whose times can be read from one clock or set with its hands. */
const CLOCK_KINDS: readonly Phase[] = PHASES.filter(p => stageNumber(p) <= stageNumber(6));
/** The easiest ones drop out as the child learns more. */
const KINDS_AT_ONCE = 5;
const REVIEW_CHANCE = 0.4;
const WEAK_CHANCE = 0.35;

/** The stage behind this one is open, or this one is finished or at least introduced. */
const isLearned = (progress: Progress, phase: Phase): boolean =>
  stageNumber(phase) < stageNumber(progress.maxUnlockedPhase)
  || (phase === progress.maxUnlockedPhase && (progress.lessons.includes(phase) || isPhaseFinished(progress, phase)));

export const arcadeKinds = (progress: Progress, except: readonly Phase[] = []): Phase[] => {
  const kinds = CLOCK_KINDS.filter(p => isLearned(progress, p) && !except.includes(p)).slice(-KINDS_AT_ONCE);
  return kinds.length > 0 ? kinds : [1];
};

interface Question {
  kind: Phase;
  target: Time;
}

/** What went wrong before comes back most often, then the kinds that are still hard for this child. */
const ask = (progress: Progress, except: readonly Phase[], previous?: Time): Question => {
  const isNew = (time: Time) => !previous || !sameFace(previous, time);
  const learned = CLOCK_KINDS.filter(p => isLearned(progress, p) && !except.includes(p));

  const due = progress.review.filter(item => learned.includes(item.kind) && isNew(item));
  if (due.length > 0 && Math.random() < REVIEW_CHANCE) {
    const { kind, hour, minute }: ReviewItem = pick(due);
    return { kind, target: { hour, minute } };
  }
  const weak = weakSkills(progress).filter(p => learned.includes(p));
  const kind = pick(weak.length > 0 && Math.random() < WEAK_CHANCE ? weak : arcadeKinds(progress, except));
  let target = generateTimeForPhase(kind);
  while (!isNew(target)) target = generateTimeForPhase(kind);
  return { kind, target };
};

/** The time as this stage writes it. */
export const timeLabel = ({ kind, target }: Question): string =>
  kind === SPOKEN_PHASE ? spokenTime(target) : formatTime(target);

const taskFor = ({ kind, target }: Question, mode: Task['mode'], start: Time): Task => ({
  kind, mode, target, start, options: [], story: '', elapsed: null, scene: null, isReview: false,
});

/** Saves the first answer to a task the same way as on the map, so that the islands know about it too. */
export const recordArcadeAnswer = (progress: Progress, task: Task | null, correct: boolean, today: string): Progress => {
  const next = correct ? countCorrect({ ...progress, score: progress.score + 1 }, today) : progress;
  if (!task) return next;
  return recordFirstAnswer(
    correct ? clearMistake(next, task)
      // The games know times that the word problems on the map never ask; those must not come back there
      : isValidReview({ kind: task.kind, ...task.target }) ? recordMistake(next, task) : next,
    task.kind, correct,
  );
};

/* --- Catching balloons --- */

export const BALLOON_ROUND = 6;

export interface BalloonTask {
  task: Task;
  label: string;
  /** Four clocks that all look different; one of them shows the target. */
  clocks: Time[];
}

const balloonClocks = ({ kind, target }: Question): Time[] => {
  switch (kind) {
    case 1: {
      const others = shuffle(Array.from({ length: 12 }, (_, i) => i + 1).filter(h => h !== target.hour));
      return shuffle([target, ...others.slice(0, 3).map(hour => ({ hour, minute: 0 }))]);
    }
    case 2:
      return combineOptions(target, { hour: neighbourHour(target.hour), minute: 0 });
    case 3:
    case SPOKEN_PHASE:
      return generateSpokenOptions(target);
    case EXACT_PHASE:
      return combineOptions(target, {
        hour: neighbourHour(target.hour), minute: (target.minute + pick([10, -10, 15, -15]) + 60) % 60,
      });
    default:
      return generateDigitalOptions(target);
  }
};

export const createBalloonTask = (progress: Progress, previous?: BalloonTask): BalloonTask => {
  const question = ask(progress, [], previous?.task.target);
  return {
    task: taskFor(question, 'choose', question.target),
    label: timeLabel(question),
    clocks: balloonClocks(question),
  };
};

/* --- The clock workshop --- */

export const WORKSHOP_ROUND = 5;
/** Different animals, so that nobody comes twice in a round. */
export const CUSTOMERS = 5;

export interface Repair {
  /** A hand fell off, the clock shows a wrong time, or it runs late or early. */
  fault: 'missing' | 'wrong' | 'drift';
  missing: Hand | null;
  /** Minutes to turn the clock on; negative when it has to go back. Zero for other faults. */
  drift: number;
  /** For a clock that runs late the task is about duration, so it isn't saved as a kind of clock reading. */
  saved: Task | null;
  task: Task;
  label: string;
}

const DRIFTS = [5, 10, 15, 20, 25, 30];

const createDrift = (previous?: Repair): Repair => {
  const start = generateTimeForPhase(4);
  const drift = pick(DRIFTS) * pick([1, -1]);
  const target = faceTime(addMinutes(start, drift));
  if (previous && sameFace(previous.task.target, target)) return createDrift(previous);
  const task = taskFor({ kind: 4, target }, 'set', start);
  return { fault: 'drift', missing: null, drift, saved: null, task, label: formatTime(target) };
};

export const createRepair = (progress: Progress, previous?: Repair): Repair => {
  if (isPhaseFinished(progress, DURATION_PHASE) && Math.random() < 0.3) return createDrift(previous);

  const question = ask(progress, [6], previous?.task.target);
  const { hour, minute } = faceTime(question.target);
  const fault = Math.random() < 0.55 ? 'missing' : 'wrong';
  // On a full hour the minute hand put on at 12 would already be right, so there the hour hand is the bad one
  const bad: Hand = minute === 0 ? 'hour' : pick<Hand>(['hour', 'minute']);
  const task = taskFor(question, 'set', bad === 'hour'
    ? { hour: ((hour + pick([1, 2, 10, 11]) - 1) % 12) + 1, minute }
    : { hour, minute: 0 });
  return { fault, missing: fault === 'missing' ? bad : null, drift: 0, saved: task, task, label: timeLabel(question) };
};

/** What the customer says at the counter. */
export const repairRequest = ({ fault, missing, drift, label }: Repair): string => {
  if (fault === 'drift') {
    return drift > 0
      ? `Moja ura zaostaja ${minutesText(drift)}. Jo nastaviš prav?`
      : `Moja ura prehiteva ${minutesText(-drift)}. Jo nastaviš prav?`;
  }
  return missing
    ? `Moji uri je odpadel kazalec! Kazati mora: ${label}.`
    : `Moja ura kaže narobe! Kazati mora: ${label}.`;
};

/** A word about a wrong repair of a clock that runs late or early. */
export const driftHint = ({ drift }: Repair): string =>
  drift > 0
    ? `Ura, ki zaostaja, kaže premalo. Zavrti zeleni kazalec za ${minutesText(drift)} naprej!`
    : `Ura, ki prehiteva, kaže preveč. Zavrti zeleni kazalec za ${minutesText(-drift)} nazaj!`;

/** The hand to show in the right place after two wrong tries. */
export const wrongHand = ({ task }: Repair, answer: Time): Hand =>
  answer.minute !== task.target.minute ? 'minute' : 'hour';

/* --- The railway --- */

export const RAILWAY_ROUND = 5;
export const STATIONS = ['Morje', 'Gozd', 'Grad', 'Mesto', 'Gora', 'Jezero', 'Vas', 'Otok'] as const;
const DELAYS = [5, 10, 15, 20];
/** Everything but the 24-hour format and the time in words. */
const NOT_ON_TIMETABLE = CLOCK_KINDS.filter(p => p !== 5 && p !== SPOKEN_PHASE);

export interface Departure {
  station: string;
  time: Time;
  label: string;
}

export interface TrainTask {
  /** The timetable; all its times are written the same way. */
  board: Departure[];
  /** Where the passenger is going. */
  station: string;
  /** Minutes the passenger's train is late, or zero. */
  delay: number;
  saved: Task | null;
  task: Task;
}

export const createTrainTask = (progress: Progress, previous?: TrainTask): TrainTask => {
  const isLate = isPhaseFinished(progress, DURATION_PHASE) && Math.random() < 0.3;
  const question = ask(progress, isLate ? [...NOT_ON_TIMETABLE, SPOKEN_PHASE] : NOT_ON_TIMETABLE, previous?.task.target);
  const delay = isLate ? pick(DELAYS) : 0;
  // The board says when it should have left; that stays in the same afternoon
  const planned = addMinutes(question.target, -delay);

  const times = [planned];
  while (times.length < 3) {
    const time = generateTimeForPhase(question.kind);
    if (![...times, question.target].some(t => sameFace(t, time))) times.push(time);
  }
  const stations = shuffle(STATIONS);
  const board = times
    .map((time, i): Departure => ({ station: stations[i], time, label: timeLabel({ kind: question.kind, target: time }) }))
    .sort((a, b) => a.time.hour * 60 + a.time.minute - (b.time.hour * 60 + b.time.minute));

  let start = { hour: pick([1, 2, 4, 5, 7, 8, 10, 11]), minute: 0 };
  while (sameFace(start, question.target)) start = { ...start, hour: (start.hour % 12) + 1 };
  const task = taskFor(question, 'set', start);
  return { board, station: stations[0], delay, saved: isLate ? null : task, task };
};

export const trainRequest = ({ station, delay }: TrainTask): string =>
  delay > 0
    ? `Grem na postajo ${station}, moj vlak pa zamuja ${minutesText(delay)}. Kdaj odpelje?`
    : `Grem na postajo ${station}. Nastavi uro na odhod mojega vlaka!`;

/** Null when the mistake has nothing to do with the timetable, but with the hands. */
export const trainHint = ({ board, station, delay }: TrainTask, answer: Time): string | null => {
  const row = board.find(d => sameFace(d.time, answer));
  if (row && row.station !== station) return `Takrat odpelje vlak na postajo ${row.station}. Poišči vrstico ${station}!`;
  if (delay === 0) return null;
  const planned = board.find(d => d.station === station)!;
  return row
    ? `To je odhod brez zamude. Prištej še ${minutesText(delay)}!`
    : `Na tabli piše ${planned.label}. Nastavi to in zavrti zeleni kazalec za ${minutesText(delay)} naprej.`;
};

/* --- The bakery --- */

export const BAKERY_ROUND = 5;
export type Pastry = 'cookies' | 'bread' | 'cake' | 'pizza' | 'muffins';

/** Whole sentences, because the words change with the gender and the number. */
const PASTRIES: Record<Pastry, { goes: string; bakes: string; out: string; ready: string; into: string }> = {
  cookies: { goes: 'Piškoti gredo', bakes: 'Pečejo se', out: 'Kdaj jih vzamemo ven?', ready: 'Piškoti morajo biti pečeni', into: 'Kdaj gredo v pečico?' },
  bread: { goes: 'Kruh gre', bakes: 'Peče se', out: 'Kdaj ga vzamemo ven?', ready: 'Kruh mora biti pečen', into: 'Kdaj gre v pečico?' },
  cake: { goes: 'Torta gre', bakes: 'Peče se', out: 'Kdaj jo vzamemo ven?', ready: 'Torta mora biti pečena', into: 'Kdaj gre v pečico?' },
  pizza: { goes: 'Pica gre', bakes: 'Peče se', out: 'Kdaj jo vzamemo ven?', ready: 'Pica mora biti pečena', into: 'Kdaj gre v pečico?' },
  muffins: { goes: 'Mafini gredo', bakes: 'Pečejo se', out: 'Kdaj jih vzamemo ven?', ready: 'Mafini morajo biti pečeni', into: 'Kdaj gredo v pečico?' },
};
const BAKING_TIMES = [10, 15, 20, 25, 30, 35, 40, 45, 60];

export interface Baking {
  pastry: Pastry;
  minutes: number;
  /** Counting on to the end, or back to the beginning. */
  task: Task;
  /** The time in the story, where the hands stand at first. */
  known: Time;
}

const bakingKinds = (progress: Progress): Phase[] =>
  isLearned(progress, BACKWARD_PHASE) ? [7, BACKWARD_PHASE] : [7];

export const createBaking = (progress: Progress, previous?: Baking): Baking => {
  const kinds = bakingKinds(progress);
  const isNew = (time: Time) => !previous || !sameFace(previous.task.target, time);
  const due = progress.review.filter(item => kinds.includes(item.kind) && isNew(item));
  const weak = weakSkills(progress).filter(p => kinds.includes(p));
  const again = due.length > 0 && Math.random() < REVIEW_CHANCE ? pick(due) : null;

  const kind = again?.kind ?? pick(weak.length > 0 && Math.random() < WEAK_CHANCE ? weak : kinds);
  const daytime = () => ({ hour: pick([9, 10, 11, 12, 13, 14, 15, 16, 17, 18]), minute: pick([0, 5, 10, 15, 20, 25, 30, 35, 40, 45, 50, 55]) });
  let target: Time = again ? { hour: again.hour, minute: again.minute } : daytime();
  while (!isNew(target)) target = daytime();

  const minutes = pick(BAKING_TIMES);
  const isBackward = kind === BACKWARD_PHASE;
  const known = addMinutes(target, isBackward ? minutes : -minutes);
  const pastry = pick((Object.keys(PASTRIES) as Pastry[]).filter(p => p !== previous?.pastry));
  return {
    pastry,
    minutes,
    known,
    task: { ...taskFor({ kind, target }, 'set', faceTime(known)), elapsed: { start: isBackward ? target : known, minutes } },
  };
};

export const bakingRequest = ({ pastry, minutes, task, known }: Baking): string => {
  const { goes, bakes, out, ready, into } = PASTRIES[pastry];
  return task.kind === BACKWARD_PHASE
    ? `${ready} ob ${formatTime(known)}. ${bakes} ${minutesText(minutes)}. ${into}`
    : `${goes} v pečico ob ${formatTime(known)}. ${bakes} ${minutesText(minutes)}. ${out}`;
};

export type Baked = 'pale' | 'golden' | 'burnt';

/** What would come out of the oven with the child's answer. */
export const bakedAt = ({ minutes, task, known }: Baking, answer: Time): Baked => {
  const baked = task.kind === BACKWARD_PHASE ? minutesMoved(answer, known) : minutesMoved(known, answer);
  return baked === minutes ? 'golden' : baked < minutes ? 'pale' : 'burnt';
};

/* --- Stars for the older games --- */

/** Finding all pairs always gives something; a good memory gives more. */
export const memoryStars = (moves: number): number => (moves <= 10 ? 3 : moves <= 14 ? 2 : 1);
