import { useEffect, useRef, useState } from 'react';
import { roundText } from '../../content';
import { BALLOON_ROUND, createBalloonTask, recordArcadeAnswer, type BalloonTask } from '../../engine/arcade';
import { audio } from '../../engine/audioEngine';
import { sameFace } from '../../engine/clockMath';
import { formatTime, isUnlocked, SPEEDRUN_PHASE, SPOKEN_PHASE } from '../../engine/gameEngine';
import { advanceMission } from '../../engine/mission';
import { dayKey } from '../../engine/progress';
import { spokenTime } from '../../engine/slovenianTime';
import { Clock } from '../Clock';
import type { GameProps } from './Playground';
import { RoundEnd, RoundStars } from './Round';

/** Long enough to see the right clock together with the words. */
const NEXT_MS = 1700;
const COLORS = [['#FF6B81', '#E0455E'], ['#38BDF8', '#0E94D2'], ['#FFC93C', '#EFA913'], ['#A78BFA', '#7C5CE0']];

/** Words in quotation marks, because they stay as they are said: »ena«, not »eno«. */
const shown = ({ task, label }: BalloonTask) => (task.kind === SPOKEN_PHASE ? `»${label}«` : label);
const request = (task: BalloonTask) => `Poči balon, ki kaže ${shown(task)}!`;

export const Balloons = ({ profile, outfit, onSay, onPlay, onRoundEnd, onExit }: GameProps) => {
  const { progress } = profile;
  const [current, setCurrent] = useState(() => createBalloonTask(progress));
  const [results, setResults] = useState<boolean[]>([]);
  /** Balloons popped by mistake in this task. */
  const [gone, setGone] = useState<number[]>([]);
  const [popped, setPopped] = useState<number | null>(null);
  const [hint, setHint] = useState('');
  const timer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  useEffect(() => () => clearTimeout(timer.current), []);
  // The first task is read once, when the game opens
  const firstSay = useRef(() => onSay(request(current)));
  useEffect(() => firstSay.current(), []);

  const isDone = results.length === BALLOON_ROUND && popped === null;
  const { task, clocks } = current;
  const inWords = task.kind === SPOKEN_PHASE;

  const show = (next: BalloonTask) => {
    setCurrent(next);
    setGone([]);
    setPopped(null);
    setHint('');
    onSay(request(next));
  };

  const pop = (place: number) => {
    if (popped !== null || gone.includes(place)) return;
    const time = clocks[place];
    const today = dayKey(new Date());
    const isFirst = gone.length === 0;

    if (!sameFace(time, task.target)) {
      audio.playFail();
      if (isFirst) onPlay(p => recordArcadeAnswer(p, task, false, today));
      setGone([...gone, place]);
      const text = `Ta balon je kazal ${inWords ? `»${spokenTime(time)}«` : formatTime(time)}.`;
      setHint(text);
      onSay(`${text} ${request(current)}`);
      return;
    }

    audio.playSuccess();
    if (isFirst) onPlay(p => advanceMission(recordArcadeAnswer(p, task, true, today), 'balloons', today));
    const now = [...results, isFirst];
    setResults(now);
    setPopped(place);
    setHint('');
    onSay(spokenTime(task.target));
    timer.current = setTimeout(() => {
      if (now.length < BALLOON_ROUND) {
        show(createBalloonTask(progress, current));
        return;
      }
      setPopped(null);
      audio.playLevelUp();
      onSay(roundText(now));
      onRoundEnd();
    }, NEXT_MS);
  };

  if (isDone) {
    return (
      <RoundEnd
        results={results}
        outfit={outfit}
        onExit={onExit}
        onAgain={() => {
          setResults([]);
          show(createBalloonTask(progress, current));
        }}
      />
    );
  }

  return (
    <>
      <div className="arcade-task" role="status">
        <RoundStars results={results} total={BALLOON_ROUND} />
        <h2>{popped === null ? 'Poči balon, ki kaže' : 'Tako je!'} <strong className={inWords ? 'in-words' : ''}>{shown(current)}</strong></h2>
        <p>{popped !== null ? (inWords ? formatTime(task.target) : spokenTime(task.target)) : hint}</p>
      </div>
      <div className={`balloon-field ${popped !== null ? 'paused' : ''} ${isUnlocked(SPEEDRUN_PHASE, progress.maxUnlockedPhase) ? 'fast' : ''}`}>
        {/* A new key lets the balloons of the next task rise from the beginning */}
        {clocks.map((time, i) => (
          <div key={`${results.length - (popped === null ? 0 : 1)}-${i}`} className={`balloon-lane lane-${i}`}>
            <button
              type="button"
              className={`balloon ${gone.includes(i) ? 'gone' : ''} ${popped === i ? 'popped' : ''}`}
              disabled={gone.includes(i)}
              aria-label={`Balon z uro, ki kaže ${formatTime(time)}`}
              // The balloon moves, so it reacts to the touch itself and not to a finished click
              onPointerDown={() => pop(i)}
              onClick={e => { if (e.detail === 0) pop(i); }}
            >
              <svg viewBox="0 0 200 270" aria-hidden="true">
                <path className="balloon-string" d="M100 214 q-14 18 0 30 t0 26" fill="none" stroke="#FFF" strokeWidth="4" strokeLinecap="round" />
                <g className="balloon-skin">
                  <path d="M100 200 l-13 20 q13 6 26 0 Z" fill={COLORS[i][1]} />
                  <path d="M100 4 C158 4 196 46 196 100 C196 158 146 206 100 206 C54 206 4 158 4 100 C4 46 42 4 100 4 Z" fill={COLORS[i][0]} />
                  <path d="M150 20 C180 38 196 66 196 100 C196 158 146 206 100 206 C150 190 178 150 176 96 C175 64 166 38 150 20 Z" fill={COLORS[i][1]} opacity="0.6" />
                  <path d="M22 78 C28 52 42 34 62 24" fill="none" stroke="#FFF" strokeWidth="9" strokeLinecap="round" opacity="0.65" />
                </g>
              </svg>
              <Clock time={time} />
              {popped === i && (
                <span className="burst" aria-hidden="true">
                  {Array.from({ length: 10 }, (_, n) => <i key={n} style={{ rotate: `${n * 36}deg`, color: COLORS[n % 4][0] }} />)}
                </span>
              )}
            </button>
          </div>
        ))}
      </div>
    </>
  );
};
