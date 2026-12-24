import { useState } from 'react';
import { audio } from '../engine/audioEngine';
import type { Time } from '../engine/clockMath';
import { handHint, handsDone, type Guide } from '../engine/coach';

export type GuideKind = 'help' | 'lesson';

interface Running {
  kind: GuideKind;
  guide: Guide;
  index: number;
  /** What the clock shows during the guide. */
  time: Time;
  /** Wrong tries on this step; after the second one the answer is shown. */
  misses: number;
  /** Said instead of the step's own text after a wrong try. */
  hint: string | null;
}

const PRAISE = ['Super!', 'Tako je!', 'Bravo!', 'Odlično!'];
export const MISSES_TO_REVEAL = 2;

/** Leads the child through the steps of a help or a lesson, one at a time. */
export function useGuide(onFinish: (kind: GuideKind, time: Time, message: string) => void) {
  const [run, setRun] = useState<Running | null>(null);
  const step = run ? run.guide.steps[run.index] : null;

  const goTo = (kind: GuideKind, guide: Guide, from: number, now: Time) => {
    let time = now;
    for (let index = from; index < guide.steps.length; index++) {
      const { action, time: start } = guide.steps[index];
      time = start ?? time;
      if (handsDone(action, time)) continue; // the child already has this right
      setRun({ kind, guide, index, time, misses: 0, hint: null });
      return;
    }
    setRun(null);
    onFinish(kind, time, guide.finish);
  };

  const advance = (time: Time) => {
    if (!run) return;
    audio.playStep();
    goTo(run.kind, run.guide, run.index + 1, time);
  };

  const miss = (hint: string) => {
    if (run) setRun({ ...run, misses: run.misses + 1, hint });
  };

  const praise = run && run.index > 0 && run.guide.steps[run.index - 1].action.type !== 'look'
    ? `${PRAISE[run.index % PRAISE.length]} ` : '';

  return {
    run,
    step,
    text: run && step ? run.hint ?? praise + step.say : '',
    revealed: (run?.misses ?? 0) >= MISSES_TO_REVEAL,
    start: (kind: GuideKind, guide: Guide, time: Time) => goTo(kind, guide, 0, time),
    stop: () => setRun(null),
    moveHands: (time: Time) => setRun(r => r && { ...r, time }),
    releaseHand: (time: Time) => {
      if (!step) return;
      if (handsDone(step.action, time)) advance(time);
      else miss(handHint(step.action, time));
    },
    /** An answer to a question, or "next" after an explanation. */
    answer: (value?: number | string) => {
      if (!run || !step) return;
      const { action } = step;
      const isRight = action.type === 'look'
        || (action.type === 'pick' && action.number === value)
        || (action.type === 'choose' && action.answer === value);
      if (isRight) advance(run.time);
      else miss(step.hint ?? step.say);
    },
  };
}
