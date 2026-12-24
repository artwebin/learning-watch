import { isGameOpen, isStarGame } from './arcade';
import { MISSION_IDS, type MissionDay, type MissionId, type Progress } from './progress';

/** A short task that is different every day, so there is always a reason to come back. */
export interface Mission {
  /** What to do, for the card and for reading aloud. */
  text: string;
  goal: number;
}

export const MISSION_STARS = 3;

export const MISSIONS: Record<MissionId, Mission> = {
  balloons: { text: 'Poči 6 pravih balonov v prvem poskusu!', goal: 6 },
  workshop: { text: 'V delavnici popravi 4 ure v prvem poskusu!', goal: 4 },
  railway: { text: 'Na železnici odpelji 4 vlake v prvem poskusu!', goal: 4 },
  bakery: { text: 'V pekarni speci 4 dobrote v prvem poskusu!', goal: 4 },
  memory: { text: 'V Spominu najdi vse pare!', goal: 1 },
  day: { text: 'Razvrsti dan brez napake!', goal: 1 },
  tasks: { text: 'Na zemljevidu reši 5 nalog v prvem poskusu!', goal: 5 },
};

const dayNumber = (day: string): number => Date.parse(`${day}T00:00:00Z`) / 86_400_000;

const isOpen = (id: MissionId, progress: Progress) =>
  !isStarGame(id) || isGameOpen(id, progress);

/** Today's task: the one already begun, or the next in turn among those the child can do. */
export const missionOn = (progress: Progress, today: string): MissionDay => {
  if (progress.mission.day === today) return progress.mission;
  const open = MISSION_IDS.filter(id => isOpen(id, progress));
  return { day: today, id: open[dayNumber(today) % open.length], count: 0, done: false };
};

/** Call after something that may belong to today's task. Finishing it gives extra stars, once a day. */
export const advanceMission = (progress: Progress, id: MissionId, today: string): Progress => {
  const mission = missionOn(progress, today);
  if (mission.id !== id || mission.done) return progress;
  const count = mission.count + 1;
  const done = count >= MISSIONS[id].goal;
  return {
    ...progress,
    mission: { ...mission, count, done },
    score: progress.score + (done ? MISSION_STARS : 0),
  };
};
