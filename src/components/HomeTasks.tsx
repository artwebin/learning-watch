import {
  alarmHint, bloomHint, bloomRequest, createAlarm, createBloomTask, isProduce, setAlarm, solveBloom, type AlarmTask, type BloomTask, type Plant,
} from '../engine/home';
import { formatTime } from '../engine/gameEngine';
import type { Progress } from '../engine/progress';
import { useSetRound } from '../hooks/useSetRound';
import type { Profile } from '../lib/profiles';
import { Scenery } from './art/Scenery';
import { TikaSays } from './GuidePanel';
import { Flower } from './HomeScene';
import { SetClock } from './play/SetClock';
import { PlayScreen } from './ui';

interface TaskProps {
  profile: Profile;
  onSay: (text: string) => void;
  onPlay: (update: (progress: Progress) => Progress) => void;
  /** Solved or left; what was won until then can be celebrated. */
  onClose: (solved: boolean) => void;
}

/** Tika tells when she wants to get up tomorrow, and the child sets her alarm clock. */
export const AlarmScreen = ({ profile, onSay, onPlay, onClose }: TaskProps) => {
  const round = useSetRound<AlarmTask>({
    total: 1,
    create: createAlarm,
    request: item => item.request,
    saved: item => item.task,
    hint: alarmHint,
    praise: item => `Hvala! Budilka bo zvonila ob ${formatTime(item.task.target)}.`,
    onSolved: (p, item, today) => setAlarm(p, item.task.target, today),
  }, { profile, onSay, onPlay, onRoundEnd: () => onClose(true) });
  const { item, hint, fails, isRight } = round;

  return (
    <PlayScreen title="Tikina budilka" className="play-workshop" stars={profile.progress.score} backdrop={<Scenery theme="evening" />} onBack={() => onClose(isRight)}>
      <div className="workshop">
        <div className="workshop-guest">
          <TikaSays outfit={{ ...profile.outfit, head: 'nightcap' }} text={isRight ? hint : item.request} happy={isRight}>
            {hint && !isRight && <p key={fails} className="bakery-hint guide-miss">{hint}</p>}
          </TikaSays>
        </div>
        <SetClock round={round} label="Nastavi" frame="alarm-clock" ring="minutes">
          <span className="bell bell-left" /><span className="bell bell-right" />
        </SetClock>
      </div>
    </PlayScreen>
  );
};

/** The child works out when the new flower blooms. */
export const BloomScreen = ({ profile, plant, bed, onSay, onPlay, onClose }: TaskProps & { plant: Plant; bed: number }) => {
  const round = useSetRound<BloomTask>({
    total: 1,
    create: () => createBloomTask(plant),
    request: bloomRequest,
    saved: item => item.task,
    hint: bloomHint,
    praise: item => `Tako je! Pridi pogledat ob ${formatTime(item.task.target)}.`,
    onSolved: p => solveBloom(p, bed),
  }, { profile, onSay, onPlay, onRoundEnd: () => onClose(true) });
  const { item, hint, fails, isRight } = round;

  return (
    <PlayScreen title={isProduce(plant.flower) ? 'Nov pridelek' : 'Nova roža'} className="play-workshop" stars={profile.progress.score} backdrop={<Scenery theme="meadow" />} onBack={() => onClose(isRight)}>
      <div className="workshop bloom-task">
        <div className="workshop-guest">
          <TikaSays outfit={profile.outfit} text={isRight ? hint : bloomRequest(item)} happy={isRight}>
            {hint && !isRight && <p key={fails} className="bakery-hint guide-miss">{hint}</p>}
          </TikaSays>
          <div className="oven-place"><Flower flower={plant.flower} growth={isRight ? 'bloom' : 'sprout'} /></div>
        </div>
        <SetClock round={round} label="Preveri" frame="garden-clock" />
      </div>
    </PlayScreen>
  );
};
