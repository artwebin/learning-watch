import { faceTime, sameFace, type Time } from './clockMath';
import { formatTime, type Task } from './gameEngine';
import { durationAfter, isProduce, lastFive, setTask, timeOf, type ProduceId } from './home';
import type { HomeState, Progress } from './progress';

/** Tika's kitchen: what the child has grown in the field is eaten here, raw or cooked. */
const DISH_LIST = ['smoothie', 'salad', 'corn-cob', 'veggie-soup', 'pumpkin-soup', 'ice-cream', 'pie', 'stew'] as const;
export type DishId = (typeof DISH_LIST)[number];
/** Ids are saved in profiles, so they must not change. */
export const DISH_IDS: readonly DishId[] = DISH_LIST;

/** Minutes are whole fives, so that the time can be set with the hands. */
export const DISHES: Record<DishId, { name: string; minutes: number; needs: readonly ProduceId[] }> = {
  smoothie: { name: 'sadni smuti', minutes: 5, needs: ['strawberry', 'blueberry'] },
  salad: { name: 'pisana solata', minutes: 10, needs: ['lettuce', 'tomato', 'radish'] },
  'corn-cob': { name: 'kuhana koruza', minutes: 15, needs: ['corn'] },
  'veggie-soup': { name: 'zelenjavna juha', minutes: 20, needs: ['carrot', 'tomato'] },
  'pumpkin-soup': { name: 'bučna juha', minutes: 30, needs: ['pumpkin', 'carrot'] },
  'ice-cream': { name: 'lubenični sladoled', minutes: 35, needs: ['watermelon', 'strawberry'] },
  pie: { name: 'borovničeva pita', minutes: 45, needs: ['blueberry'] },
  stew: { name: 'čarobna enolončnica', minutes: 60, needs: ['bean', 'tomato', 'corn'] },
};

export const POTS = 2;

export interface Pot {
  dish: DishId;
  /** Moments in milliseconds. */
  startedAt: number;
  readyAt: number;
  /** The child has worked out when it is ready. */
  solved: boolean;
}

const MINUTE = 60_000;

/** What is left of the harvest; "picked" itself never goes down, so the collection of grown kinds stays. */
export const inStock = ({ picked, used }: Pick<HomeState, 'picked' | 'used'>, id: ProduceId): number =>
  Math.max(0, (picked[id] ?? 0) - (used[id] ?? 0));

export const missingFor = (home: HomeState, dish: DishId): ProduceId[] => DISHES[dish].needs.filter(id => inStock(home, id) === 0);

/** Hearts for the food of one day. An empty row means nothing bad, only that Tika can still eat. */
export const FULL_HEARTS = 5;
const RAW_HEARTS = 1;
const DISH_HEARTS = 2;
/** Raw food alone does not fill her, so that a full tummy always takes a dish and its task with the clock. */
export const RAW_LIMIT = 3;
/** Won once a day, when the last heart is filled. */
export const FULL_STARS = 2;
export const heartsOn = ({ fed }: Pick<HomeState, 'fed'>, today: string): number => (fed.day === today ? fed.hearts : 0);

const take = (used: HomeState['used'], ids: readonly ProduceId[]): HomeState['used'] =>
  ids.reduce((sum, id) => ({ ...sum, [id]: (sum[id] ?? 0) + 1 }), used);

const eat = (progress: Progress, home: HomeState, hearts: number, limit: number, today: string): Progress => {
  const before = heartsOn(home, today);
  const after = Math.max(before, Math.min(limit, before + hearts));
  return {
    ...progress,
    score: progress.score + (before < FULL_HEARTS && after === FULL_HEARTS ? FULL_STARS : 0),
    home: { ...home, fed: { day: today, hearts: after } },
  };
};

/** Tika eats one thing from the crate, just as it is. */
export const feed = (progress: Progress, id: ProduceId, today: string): Progress => {
  const { home } = progress;
  if (!isProduce(id) || inStock(home, id) === 0) return progress;
  return eat(progress, { ...home, used: take(home.used, [id]) }, RAW_HEARTS, RAW_LIMIT, today);
};

export const freePot = ({ pots }: Pick<HomeState, 'pots'>): number => pots.findIndex(p => !p);

export const cook = (progress: Progress, pot: number, dish: DishId, now: number): Progress => {
  const { home } = progress;
  if (pot < 0 || pot >= POTS || home.pots[pot] || missingFor(home, dish).length > 0) return progress;
  const startedAt = lastFive(now);
  const { minutes, needs } = DISHES[dish];
  const cooking: Pot = { dish, startedAt, readyAt: startedAt + minutes * MINUTE, solved: false };
  return { ...progress, home: { ...home, used: take(home.used, needs), pots: home.pots.map((p, i) => (i === pot ? cooking : p)) } };
};

/** Food never burns or gets cold, so nothing is lost when the child comes back later. */
export const isReady = ({ readyAt }: Pot, now: number): boolean => now >= readyAt;

/** Once the child has worked out the time, Tika eats a dish that is ready and leaves the pot free. */
export const serve = (progress: Progress, pot: number, now: number, today: string): Progress => {
  const { home } = progress;
  const cooking = home.pots[pot];
  if (!cooking?.solved || !isReady(cooking, now)) return progress;
  return eat(progress, {
    ...home,
    pots: home.pots.map((p, i) => (i === pot ? null : p)),
    served: { ...home.served, [cooking.dish]: (home.served[cooking.dish] ?? 0) + 1 },
  }, DISH_HEARTS, FULL_HEARTS, today);
};

export interface DishTask {
  task: Task;
  pot: Pot;
}

export const createDishTask = (pot: Pot): DishTask => {
  const start = timeOf(pot.startedAt);
  return {
    pot,
    task: setTask({
      kind: 7,
      target: timeOf(pot.readyAt),
      start: faceTime(start),
      elapsed: { start, minutes: (pot.readyAt - pot.startedAt) / MINUTE },
    }),
  };
};

export const capital = (text: string): string => text[0].toUpperCase() + text.slice(1);

export const dishRequest = ({ pot }: DishTask): string => {
  const { name, minutes } = DISHES[pot.dish];
  return `Pripravljati začneva ob ${formatTime(timeOf(pot.startedAt))}. ${capital(name)} potrebuje ${durationAfter(minutes)}. Kdaj bom lahko jedla?`;
};

export const dishHint = ({ pot, task }: DishTask, answer: Time): string => {
  const duration = durationAfter(DISHES[pot.dish].minutes);
  return sameFace(answer, task.start)
    ? `Takrat šele začneva. Zavrti zeleni kazalec za ${duration} naprej!`
    : `Začni pri ${formatTime(timeOf(pot.startedAt))} in zavrti zeleni kazalec za ${duration} naprej.`;
};

export const solveDish = (progress: Progress, pot: number): Progress => ({
  ...progress,
  home: { ...progress.home, pots: progress.home.pots.map((p, i) => (p && i === pot ? { ...p, solved: true } : p)) },
});
