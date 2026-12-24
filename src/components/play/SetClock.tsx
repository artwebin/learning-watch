import type { ReactNode } from 'react';
import { minutesMoved, sameFace, type Time } from '../../engine/clockMath';
import { SPOKEN_PHASE, type Task } from '../../engine/gameEngine';
import { Clock } from '../Clock';
import { BigButton } from '../ui';

interface Round {
  item: { task: Task };
  time: Time;
  fails: number;
  isRight: boolean;
  turn?: (time: Time) => void;
  check: () => void;
}

/** The clock the child sets in a game, with its button. After two wrong tries a dashed hand shows the way. */
export const SetClock = ({ round, label, frame, children }: {
  round: Round; label: string; frame: string; children?: ReactNode;
}) => {
  const { item: { task }, time, fails, isRight } = round;
  const isOff = !sameFace(time, task.target);
  // In stories about duration the time that has passed is painted, once the child needs help
  const moved = task.elapsed && (fails > 0 || isRight) ? minutesMoved(task.start, time) : 0;
  return (
    <div className="workshop-bench">
      <div className={`set-clock ${frame} ${isRight ? 'animate-pop' : ''}`}>
        {children}
        <Clock
          time={time}
          onChange={round.turn}
          hourRing={task.kind !== SPOKEN_PHASE}
          minuteRing={task.kind === SPOKEN_PHASE}
          arc={moved > 0 ? { from: task.start.minute, minutes: moved } : moved < 0 ? { from: time.minute, minutes: -moved } : undefined}
          ghost={fails >= 2 && !isRight && isOff
            ? { hand: time.minute !== task.target.minute ? 'minute' : 'hour', time: task.target } : undefined}
        />
      </div>
      <BigButton variant={isRight ? 'success' : 'primary'} onClick={round.check} disabled={isRight}>
        {isRight ? 'Odlično!' : label}
      </BigButton>
    </div>
  );
};
