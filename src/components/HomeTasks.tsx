import type { ReactNode } from 'react';
import {
  alarmHint, bloomHint, bloomRequest, createAlarm, createBloomTask, isProduce, setAlarm, solveBloom, type AlarmTask, type BloomTask, type Plant,
} from '../engine/home';
import { formatTime, type Task } from '../engine/gameEngine';
import { createDishTask, dishHint, dishRequest, solveDish, type DishTask, type Pot } from '../engine/kitchen';
import type { Progress } from '../engine/progress';
import { useSetRound } from '../hooks/useSetRound';
import type { Profile } from '../lib/profiles';
import { DISH_ART, POT_ART } from './dishArt';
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

interface WaitProps<T extends { task: Task }> extends TaskProps {
  title: string;
  rules: Parameters<typeof useSetRound<T>>[0];
  picture: (isRight: boolean) => ReactNode;
}

/** The child works out when something that takes a while will be done. */
const WaitScreen = <T extends { task: Task }>({ title, rules, picture, profile, onSay, onPlay, onClose }: WaitProps<T>) => {
  const round = useSetRound<T>(rules, { profile, onSay, onPlay, onRoundEnd: () => onClose(true) });
  const { item, hint, fails, isRight } = round;

  return (
    <PlayScreen title={title} className="play-workshop" stars={profile.progress.score} backdrop={<Scenery theme="meadow" />} onBack={() => onClose(isRight)}>
      <div className="workshop bloom-task">
        <div className="workshop-guest">
          <TikaSays outfit={profile.outfit} text={isRight ? hint : rules.request(item)} happy={isRight}>
            {hint && !isRight && <p key={fails} className="bakery-hint guide-miss">{hint}</p>}
          </TikaSays>
          <div className="oven-place">{picture(isRight)}</div>
        </div>
        <SetClock round={round} label="Preveri" frame="garden-clock" />
      </div>
    </PlayScreen>
  );
};

/** When does the new plant bloom or ripen? */
export const BloomScreen = ({ plant, bed, ...props }: TaskProps & { plant: Plant; bed: number }) => (
  <WaitScreen<BloomTask>
    {...props}
    title={isProduce(plant.flower) ? 'Nov pridelek' : 'Nova roža'}
    picture={isRight => <Flower flower={plant.flower} growth={isRight ? 'bloom' : 'sprout'} />}
    rules={{
      total: 1,
      create: () => createBloomTask(plant),
      request: bloomRequest,
      saved: item => item.task,
      hint: bloomHint,
      praise: item => `Tako je! Pridi pogledat ob ${formatTime(item.task.target)}.`,
      onSolved: p => solveBloom(p, bed),
    }}
  />
);

/** When can Tika eat the dish that has just been put in the pot? */
export const DishScreen = ({ cooking, pot, ...props }: TaskProps & { cooking: Pot; pot: number }) => (
  <WaitScreen<DishTask>
    {...props}
    title="V kuhinji"
    picture={isRight => <svg className="flower" viewBox="0 0 100 100" aria-hidden="true">{isRight ? DISH_ART[cooking.dish] : POT_ART}</svg>}
    rules={{
      total: 1,
      create: () => createDishTask(cooking),
      request: dishRequest,
      saved: item => item.task,
      hint: dishHint,
      praise: item => `Tako je! Ob ${formatTime(item.task.target)} bom jedla. Komaj čakam!`,
      onSolved: p => solveDish(p, pot),
    }}
  />
);
