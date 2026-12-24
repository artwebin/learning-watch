import { SPEEDRUN_PHASE, WINS_TO_UNLOCK, type Phase } from '../engine/gameEngine';
import type { Progress } from '../engine/progress';

/** How much of a stage is done, one piece per right answer. */
export const StageProgress = ({ progress, phase }: { progress: Progress; phase: Phase }) => {
  if (phase === SPEEDRUN_PHASE) return null;
  const goal = WINS_TO_UNLOCK[phase];
  const wins = Math.min(progress.phaseWins[phase] ?? 0, goal);
  return (
    <span className="stage-progress" role="img" aria-label={`Pravilni odgovori: ${wins} od ${goal}`}>
      <b aria-hidden="true">{wins} / {goal}</b>
      {Array.from({ length: goal }, (_, i) => <span key={i} className={i < wins ? 'on' : ''} />)}
    </span>
  );
};
