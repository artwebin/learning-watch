import { bakedAt, BAKERY_ROUND, bakingRequest, createBaking, type Baked } from '../../engine/arcade';
import { diagnose } from '../../engine/coach';
import { formatTime } from '../../engine/gameEngine';
import { useSetRound } from '../../hooks/useSetRound';
import { Oven } from '../art/journeys';
import { TikaSays } from '../GuidePanel';
import type { GameProps } from './Playground';
import { RoundEnd, RoundStars } from './Round';
import { SetClock } from './SetClock';

const RESULT: Record<Baked, string> = { pale: 'Ojoj, še surovo!', golden: 'Mmm, ravno prav!', burnt: 'Ojoj, zažgano!' };

export const Bakery = (props: GameProps) => {
  const { outfit, onExit } = props;
  const round = useSetRound({
    mission: 'bakery',
    total: BAKERY_ROUND,
    create: createBaking,
    request: bakingRequest,
    saved: item => item.task,
    hint: (item, answer) => `${RESULT[bakedAt(item, answer)]} ${diagnose(item.task, answer)}`,
    praise: item => `${RESULT.golden} Pravi čas je ${formatTime(item.task.target)}.`,
  }, props);
  const { item, results, isRight, hint, fails, checked, index } = round;

  if (round.isDone) return <RoundEnd results={results} outfit={{ ...outfit, head: 'chef' }} onExit={onExit} onAgain={round.again} />;

  return (
    <div className="workshop bakery">
      <div className="workshop-guest">
        <RoundStars results={results} total={BAKERY_ROUND} />
        <TikaSays outfit={{ ...outfit, head: 'chef' }} text={isRight ? hint : bakingRequest(item)} happy={isRight}>
          {hint && !isRight && <p key={fails} className="bakery-hint guide-miss">{hint}</p>}
        </TikaSays>
        <div key={index} className="oven-place"><Oven pastry={item.pastry} baked={checked ? bakedAt(item, checked) : 'pale'} /></div>
      </div>
      <SetClock round={round} label="Preveri" frame="kitchen-clock" />
    </div>
  );
};
