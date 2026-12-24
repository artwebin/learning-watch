import { useEffect, useRef, useState } from 'react';
import type { GameProps } from '../components/play/Playground';
import { roundText } from '../content';
import { recordArcadeAnswer } from '../engine/arcade';
import { audio } from '../engine/audioEngine';
import { sameFace, type Time } from '../engine/clockMath';
import type { Task } from '../engine/gameEngine';
import { advanceMission } from '../engine/mission';
import { dayKey, type MissionId, type Progress } from '../engine/progress';

const NEXT_MS = 2400;

interface Rules<T> {
  /** Tika's task of the day this counts for. */
  mission?: MissionId;
  total: number;
  create: (progress: Progress, previous?: T) => T;
  request: (item: T) => string;
  /** What to save about reading the clock; null when the task was about something else too. */
  saved: (item: T) => Task | null;
  hint: (item: T, answer: Time) => string;
  praise: (item: T) => string;
  /** What else to save once the answer is right, also when it took more tries. */
  onSolved?: (progress: Progress, item: T, today: string) => Progress;
}

/** A round of tasks that are answered by setting the hands of one clock. */
export function useSetRound<T extends { task: Task }>(
  rules: Rules<T>,
  { profile, onSay, onPlay, onRoundEnd }: Pick<GameProps, 'profile' | 'onSay' | 'onPlay' | 'onRoundEnd'>,
) {
  const { progress } = profile;
  const [item, setItem] = useState(() => rules.create(progress));
  const [time, setTime] = useState<Time>(item.task.start);
  const [results, setResults] = useState<boolean[]>([]);
  const [fails, setFails] = useState(0);
  /** The last answer that was checked, until the hands move again. */
  const [checked, setChecked] = useState<Time | null>(null);
  const [isRight, setIsRight] = useState(false);
  const [hint, setHint] = useState('');
  const timer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  useEffect(() => () => clearTimeout(timer.current), []);
  // The first task is read once, when the game opens
  const firstSay = useRef(() => onSay(rules.request(item)));
  useEffect(() => firstSay.current(), []);

  const next = () => {
    const created = rules.create(progress, item);
    setItem(created);
    setTime(created.task.start);
    setFails(0);
    setChecked(null);
    setIsRight(false);
    setHint('');
    onSay(rules.request(created));
  };

  const tell = (text: string) => {
    setHint(text);
    onSay(text);
  };

  const check = () => {
    const today = dayKey(new Date());
    const isFirst = fails === 0;
    setChecked(time);
    if (!sameFace(time, item.task.target)) {
      audio.playFail();
      if (isFirst) onPlay(p => recordArcadeAnswer(p, rules.saved(item), false, today));
      setFails(fails + 1);
      tell(rules.hint(item, time));
      return;
    }
    audio.playSuccess();
    if (isFirst) {
      onPlay(p => {
        const won = recordArcadeAnswer(p, rules.saved(item), true, today);
        return rules.mission ? advanceMission(won, rules.mission, today) : won;
      });
    }
    if (rules.onSolved) onPlay(p => rules.onSolved!(p, item, today));
    const now = [...results, isFirst];
    setResults(now);
    setIsRight(true);
    tell(rules.praise(item));
    timer.current = setTimeout(() => {
      if (now.length < rules.total) {
        next();
        return;
      }
      setIsRight(false);
      audio.playLevelUp();
      onSay(roundText(now));
      onRoundEnd();
    }, NEXT_MS);
  };

  return {
    item, time, results, fails, checked, isRight, hint, check,
    /** Which task of the round this is, from 0. */
    index: results.length - (isRight ? 1 : 0),
    isDone: results.length === rules.total && !isRight,
    turn: isRight ? undefined : (now: Time) => {
      setTime(now);
      setChecked(null);
    },
    again: () => {
      setResults([]);
      next();
    },
  };
}
