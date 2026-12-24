import { addMinutes, faceTime, sameFace, type Hand, type Time } from './clockMath';
import {
  combineOptions, DURATION_PHASE, EXACT_PHASE, formatTime, generateDigitalOptions, generateSpokenOptions,
  generateTimeForPhase, isUnlocked, neighbourHour, pick, PHASES, shuffle, SPOKEN_PHASE, stageNumber,
  type Phase, type ReviewItem, type Task,
} from './gameEngine';
import { clearMistake, countCorrect, isPhaseFinished, recordFirstAnswer, recordMistake, type Progress } from './progress';
import { weakSkills } from './report';
import { minutesText, spokenTime } from './slovenianTime';

/** Games that give stars: one for every task solved at the first try. */
export type StarGame = 'balloons' | 'workshop';

/** The stage a child has to reach, so that every game asks only what was already learned. */
export const OPENS_AT: Record<StarGame, Phase> = { balloons: 2, workshop: 3 };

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
  return recordFirstAnswer(correct ? clearMistake(next, task) : recordMistake(next, task), task.kind, correct);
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

/* --- Stars for the older games --- */

/** Finding all pairs always gives something; a good memory gives more. */
export const memoryStars = (moves: number): number => (moves <= 10 ? 3 : moves <= 14 ? 2 : 1);
