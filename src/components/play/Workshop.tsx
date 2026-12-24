import { useEffect, useRef, useState } from 'react';
import { roundText } from '../../content';
import {
  createRepair, CUSTOMERS, driftHint, recordArcadeAnswer, repairRequest, WORKSHOP_ROUND, wrongHand, type Repair,
} from '../../engine/arcade';
import { audio } from '../../engine/audioEngine';
import { sameFace, type Hand, type Time } from '../../engine/clockMath';
import { diagnose } from '../../engine/coach';
import { EXACT_PHASE } from '../../engine/gameEngine';
import { advanceMission } from '../../engine/mission';
import { dayKey } from '../../engine/progress';
import { spokenTime } from '../../engine/slovenianTime';
import { AlarmClock, Customer } from '../art/customers';
import { Clock } from '../Clock';
import { TikaSays } from '../GuidePanel';
import { BigButton } from '../ui';
import type { GameProps } from './Playground';
import { RoundEnd, RoundStars } from './Round';

const NEXT_MS = 2000;

const HANDS: { hand: Hand; name: string; length: number }[] = [
  { hand: 'hour', name: 'Kratki, za ure', length: 54 },
  { hand: 'minute', name: 'Dolgi, za minute', length: 92 },
];

export const Workshop = ({ profile, outfit, onSay, onPlay, onRoundEnd, onExit }: GameProps) => {
  const { progress } = profile;
  const [repair, setRepair] = useState(() => createRepair(progress));
  const [time, setTime] = useState<Time>(repair.task.start);
  /** The hand still lying in the box. */
  const [missing, setMissing] = useState<Hand | null>(repair.missing);
  const [results, setResults] = useState<boolean[]>([]);
  const [fails, setFails] = useState(0);
  const [isRight, setIsRight] = useState(false);
  const [hint, setHint] = useState('');
  /** Animals come in a different order each time the game is opened. */
  const [firstGuest] = useState(() => Math.floor(Math.random() * CUSTOMERS));
  const timer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  useEffect(() => () => clearTimeout(timer.current), []);
  const firstSay = useRef(() => onSay(repairRequest(repair)));
  useEffect(() => firstSay.current(), []);

  const { task } = repair;
  const isDone = results.length === WORKSHOP_ROUND && !isRight;

  const show = (next: Repair) => {
    setRepair(next);
    setTime(next.task.start);
    setMissing(next.missing);
    setFails(0);
    setIsRight(false);
    setHint('');
    onSay(repairRequest(next));
  };

  const tell = (text: string) => {
    setHint(text);
    onSay(text);
  };

  const putOn = (hand: Hand) => {
    if (hand !== missing) {
      audio.playFail();
      tell(hand === 'hour' ? 'Kratki rdeči kazalec je še na uri. Manjka drugi!' : 'Dolgi zeleni kazalec je še na uri. Manjka drugi!');
      return;
    }
    audio.playStep();
    setMissing(null);
    tell('Kazalec je na uri! Zdaj ga zavrti na pravo mesto.');
  };

  const check = () => {
    const today = dayKey(new Date());
    if (!sameFace(time, task.target)) {
      audio.playFail();
      if (fails === 0) onPlay(p => recordArcadeAnswer(p, repair.saved, false, today));
      setFails(fails + 1);
      const text = repair.fault === 'drift' ? driftHint(repair) : diagnose(task, time);
      tell(fails === 0 ? text : `${text} Pomagaj si s črtkanim kazalcem.`);
      return;
    }
    audio.playSuccess();
    const atOnce = fails === 0;
    if (atOnce) onPlay(p => advanceMission(recordArcadeAnswer(p, repair.saved, true, today), 'workshop', today));
    const now = [...results, atOnce];
    setResults(now);
    setIsRight(true);
    tell(`Hvala! Zdaj kaže prav: ${spokenTime(task.target)}.`);
    timer.current = setTimeout(() => {
      if (now.length < WORKSHOP_ROUND) {
        show(createRepair(progress, repair));
        return;
      }
      setIsRight(false);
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
          show(createRepair(progress, repair));
        }}
      />
    );
  }

  const guest = firstGuest + results.length - (isRight ? 1 : 0);
  const helpHand = wrongHand(repair, time);

  return (
    <div className="workshop">
      <div className="workshop-guest">
        <RoundStars results={results} total={WORKSHOP_ROUND} />
        <div className="guest" key={guest}>
          <Customer index={guest} happy={isRight} />
          <p className="bubble" role="status">{isRight ? hint : repairRequest(repair)}</p>
        </div>
        {hint && !isRight && (
          <div key={`${fails}-${hint}`} className={fails > 0 ? 'guide-miss' : ''}><TikaSays outfit={outfit} text={hint} /></div>
        )}
      </div>

      <div className="workshop-bench">
        <div className={`repair-clock ${isRight ? 'animate-pop' : ''}`}>
          <AlarmClock />
          <Clock
            time={time}
            onChange={missing || isRight ? undefined : setTime}
            hidden={missing ?? undefined}
            snapMinutes={task.kind === EXACT_PHASE ? 1 : 5}
            minuteRing={[3, 4, EXACT_PHASE].includes(task.kind)}
            hourRing={task.kind === 5}
            ghost={fails >= 2 && !isRight && !sameFace(time, task.target) ? { hand: helpHand, time: task.target } : undefined}
          />
        </div>
        {missing ? (
          <div className="hand-box" role="group" aria-label="Škatla s kazalci">
            <p>Kateri kazalec manjka?</p>
            {HANDS.map(({ hand, name, length }) => (
              <button type="button" key={hand} onClick={() => putOn(hand)}>
                <svg viewBox="0 0 120 34" aria-hidden="true">
                  <path d={`M8 13 H${length} V5 L${length + 22} 17 L${length} 29 V21 H8 Z`} fill={`var(--${hand}-hand)`} stroke="#FFF" strokeWidth="3" strokeLinejoin="round" />
                  <circle cx="14" cy="17" r="11" fill={`var(--${hand}-hand)`} /><circle cx="14" cy="17" r="4" fill="#FFF" />
                </svg>
                {name}
              </button>
            ))}
          </div>
        ) : (
          <BigButton variant={isRight ? 'success' : 'primary'} onClick={check} disabled={isRight}>
            {isRight ? 'Odlično!' : 'Popravljeno!'}
          </BigButton>
        )}
      </div>
    </div>
  );
};
