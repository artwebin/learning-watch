import { useState } from 'react';
import { createTrainTask, CUSTOMERS, RAILWAY_ROUND, trainHint, trainRequest } from '../../engine/arcade';
import { diagnose } from '../../engine/coach';
import { SPOKEN_PHASE } from '../../engine/gameEngine';
import { useSetRound } from '../../hooks/useSetRound';
import { Customer } from '../art/customers';
import { StationSign, Train } from '../art/journeys';
import { TikaSays } from '../GuidePanel';
import type { GameProps } from './Playground';
import { RoundEnd, RoundStars } from './Round';
import { SetClock } from './SetClock';

export const Railway = (props: GameProps) => {
  const { outfit, onExit } = props;
  const [firstGuest] = useState(() => Math.floor(Math.random() * CUSTOMERS));
  const round = useSetRound({
    mission: 'railway',
    total: RAILWAY_ROUND,
    create: createTrainTask,
    request: trainRequest,
    saved: item => item.saved,
    hint: (item, answer) => trainHint(item, answer) ?? diagnose(item.task, answer),
    praise: item => `Vlak na postajo ${item.station} odpelje. Srečno pot!`,
  }, props);
  const { item, results, isRight, hint, fails, index } = round;

  if (round.isDone) return <RoundEnd results={results} outfit={outfit} onExit={onExit} onAgain={round.again} />;

  const guest = firstGuest + index;
  return (
    <>
      <div className="workshop railway">
        <div className="workshop-guest">
          <RoundStars results={results} total={RAILWAY_ROUND} />
          <div className="guest" key={guest}>
            <Customer index={guest} happy={isRight} />
            <p className="bubble" role="status">{isRight ? hint : trainRequest(item)}</p>
          </div>
          <table className={`timetable ${item.task.kind === SPOKEN_PHASE ? 'in-words' : ''}`}>
            <caption>Odhodi</caption>
            <tbody>
              {item.board.map(({ station, label }) => {
                const isOwn = station === item.station;
                return (
                  <tr key={station} className={isOwn && (isRight || fails >= 2) ? 'own' : ''}>
                    <th scope="row"><StationSign name={station} />{station}</th>
                    <td>{label}{isOwn && item.delay > 0 && <span className="delay">+{item.delay} min</span>}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
          {hint && !isRight && <div key={fails} className="guide-miss"><TikaSays outfit={outfit} text={hint} /></div>}
        </div>
        <SetClock round={round} label="Odhod!" frame="station-clock" />
      </div>
      <div className="track-line" aria-hidden="true">
        <div key={guest} className={`train ${isRight ? 'leaving' : ''}`}>
          <Train />
          {isRight && <span className="train-rider"><Customer index={guest} happy /></span>}
        </div>
      </div>
    </>
  );
};
