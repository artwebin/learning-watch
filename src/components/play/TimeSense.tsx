import { useEffect, useRef, useState } from 'react';
import { audio } from '../../engine/audioEngine';
import { SENSE_SECONDS, senseResult, type SenseResult, type SenseSeconds } from '../../engine/playground';
import { isGameRecord } from '../../engine/progress';
import { Tika } from '../Tika';
import { TikaSays } from '../GuidePanel';
import { BigButton } from '../ui';
import type { GameProps } from './Playground';

const LABELS: Record<SenseSeconds, string> = { 10: '10 sekund', 30: '30 sekund', 60: '1 minuta' };

const VERDICTS: Record<SenseResult['verdict'], string> = {
  perfect: 'Neverjetno! V glavi imaš pravo uro!',
  close: 'Zelo blizu!',
  early: 'Malo prehitro! Poskusi počasi šteti: enaindvajset, dvaindvajset, triindvajset ... Vsaka beseda traja približno 1 sekundo.',
  late: 'Malo prepozno! Poskusi šteti: enaindvajset, dvaindvajset, triindvajset ... Vsaka beseda traja približno 1 sekundo.',
};

const decimal = (n: number) => n.toFixed(1).replace('.', ',');

type State =
  | { step: 'ready' }
  | { step: 'running'; since: number }
  | { step: 'done'; result: SenseResult; isRecord: boolean }
  /** Nobody pressed for a very long time. */
  | { step: 'forgotten' };

export const TimeSense = ({ profile, outfit, onSay, onResult }: GameProps) => {
  const [goal, setGoal] = useState<SenseSeconds>(10);
  const [state, setState] = useState<State>({ step: 'ready' });
  const giveUp = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  useEffect(() => () => clearTimeout(giveUp.current), []);
  const best = profile.progress.games[`sense-${goal}`];

  const start = () => {
    audio.playStep();
    setState({ step: 'running', since: performance.now() });
    giveUp.current = setTimeout(() => setState({ step: 'forgotten' }), goal * 3000);
  };

  const stop = (since: number) => {
    clearTimeout(giveUp.current);
    const result = senseResult(goal, performance.now() - since);
    const key = `sense-${goal}` as const;
    const isRecord = isGameRecord(profile.progress, key, result.off);
    onResult(key, result.off);
    setState({ step: 'done', result, isRecord });
    if (result.verdict === 'perfect' || result.verdict === 'close') audio.playSuccess();
    else audio.playStep();
    onSay(VERDICTS[result.verdict]);
  };

  if (state.step === 'running') {
    return (
      <button type="button" className="sense-stop" onClick={() => stop(state.since)}>
        <Tika outfit={outfit} mood="happy" />
        <strong>Zdaj!</strong>
        <span>Zapri oči in tapni kamor koli, ko misliš, da je čas potekel: {LABELS[goal]}.</span>
      </button>
    );
  }

  return (
    <>
      <TikaSays
        outfit={outfit}
        happy={state.step === 'done'}
        text={state.step === 'done' ? VERDICTS[state.result.verdict]
          : state.step === 'forgotten' ? 'Minilo je že zelo veliko časa. Poskusiva še enkrat!'
          : 'Pritisni Začni in zapri oči. Ko misliš, da je čas potekel, tapni zaslon!'}
      />
      {state.step === 'done' && (
        <div className="sense-result">
          <span>Cilj: {LABELS[goal]}</span>
          <strong>{decimal(state.result.seconds)} s</strong>
          <SenseLine goal={goal} seconds={state.result.seconds} />
          <span>{state.isRecord ? '🏅 Tvoj najboljši poskus!' : `Razlika: ${decimal(state.result.off)} s`}</span>
        </div>
      )}
      <div className="play-tabs" role="group" aria-label="Koliko časa">
        {SENSE_SECONDS.map(seconds => (
          <button
            type="button"
            key={seconds}
            className={seconds === goal ? 'selected' : ''}
            aria-pressed={seconds === goal}
            onClick={() => { setGoal(seconds); setState({ step: 'ready' }); }}
          >
            {LABELS[seconds]}
          </button>
        ))}
      </div>
      <BigButton variant="success" onClick={start}>{state.step === 'ready' ? 'Začni' : 'Še enkrat'}</BigButton>
      {best !== undefined && <p className="play-note">🏅 Najmanjša razlika: {decimal(best)} s</p>}
    </>
  );
};

/** The goal in the middle, the child's press beside it. */
const SenseLine = ({ goal, seconds }: { goal: number; seconds: number }) => (
  <div className="sense-line" aria-hidden="true">
    <span className="sense-goal" />
    <span className="sense-press" style={{ left: `${Math.min(100, (seconds / goal) * 50)}%` }}>👆</span>
  </div>
);
