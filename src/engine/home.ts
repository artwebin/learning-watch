import { addMinutes, faceTime, sameFace, type Time } from './clockMath';
import { diagnose } from './coach';
import { BACKWARD_PHASE, FIRST_JOURNEY, formatTime, pick, SPOKEN_PHASE, type Task } from './gameEngine';
import { dayBefore, isPhaseFinished, type Progress } from './progress';
import { DAY_EVENTS, eventTime, type EventId, type Routine } from './routine';
import { durationText, minutesText, spokenTime } from './slovenianTime';

/** Tika's house: opened after the first journey, furnished with the stars the child has collected. */
export type Room = 'living' | 'kitchen' | 'bedroom' | 'garden' | 'field';
export const ROOMS: readonly Room[] = ['living', 'kitchen', 'bedroom', 'garden', 'field'];

export interface HomeItem {
  id: string;
  name: string;
  room: Room;
  price: number;
  /** Only one of the things with the same spot can stand in the room at once. */
  spot: string;
}

const things = (room: Room, list: [price: number, id: string, name: string, spot?: string][]): HomeItem[] =>
  list.map(([price, id, name, spot = id]) => ({ id, name, room, price, spot: `${room}-${spot}` }));

/** Ids are saved in profiles, so they must not change. A new price only counts for those who buy later. */
export const HOME_ITEMS: readonly HomeItem[] = [
  ...things('living', [
    [5, 'picture-sea', 'slika morja', 'picture'],
    [6, 'plant', 'lončnica'],
    [8, 'rug-round', 'okrogla preproga', 'rug'],
    [10, 'curtains', 'zavese'],
    [10, 'wall-stripes', 'črtaste tapete', 'wall'],
    [12, 'table', 'mizica'],
    [15, 'lamp', 'svetilka'],
    [20, 'sofa-red', 'rdeč kavč', 'sofa'],
    [25, 'picture-tika', 'Tikin portret', 'picture'],
    [30, 'bookshelf', 'knjižna polica'],
    [30, 'wall-stars', 'zvezdnate tapete', 'wall'],
    [35, 'rug-rainbow', 'mavrična preproga', 'rug'],
    [45, 'cat', 'mucka'],
    [50, 'sofa-cloud', 'oblačen kavč', 'sofa'],
    [60, 'fireplace', 'kamin'],
  ]),
  ...things('bedroom', [
    [8, 'nightlight', 'nočna lučka'],
    [10, 'teddy', 'medvedek'],
    [10, 'wall-pink', 'rožnate stene', 'wall'],
    [12, 'rug-fluffy', 'puhasta preproga'],
    [12, 'poster', 'slika planeta'],
    [15, 'mobile', 'viseče zvezde'],
    [18, 'chest', 'skrinja za igrače'],
    [20, 'bed-wood', 'lesena postelja', 'bed'],
    [20, 'wall-moons', 'tapete z lunami', 'wall'],
    [25, 'garland', 'barvne lučke'],
    [30, 'rocket', 'raketa'],
    [50, 'telescope', 'teleskop'],
    [60, 'bed-boat', 'postelja ladjica', 'bed'],
  ]),
  ...things('garden', [
    [8, 'path', 'tlakovana pot'],
    [8, 'pinwheel', 'vetrnica'],
    [10, 'fence', 'ograja'],
    [10, 'gnome', 'palček'],
    [12, 'birdhouse', 'ptičja hišica'],
    [15, 'bench', 'klopca'],
    [20, 'sandbox', 'peskovnik'],
    [25, 'lanterns', 'lampijončki'],
    [30, 'tree', 'jablana'],
    [40, 'swing', 'gugalnica'],
    [45, 'pond', 'ribnik'],
    [50, 'bunny', 'zajček'],
  ]),
];

/** How many stages of the first journey are done; the house waits for all of them, but not for the later ones. */
export const stagesDone = (progress: Progress): number => FIRST_JOURNEY.filter(p => isPhaseFinished(progress, p)).length;
export const isHomeOpen = (progress: Progress): boolean => stagesDone(progress) === FIRST_JOURNEY.length;

/** Stars that can still be spent. The collected ones never go down, so clothes and stickers stay. */
export const wallet = ({ score, home }: Pick<Progress, 'score' | 'home'>): number => Math.max(0, score - home.spent);

const spend = (progress: Progress, price: number): Progress =>
  ({ ...progress, home: { ...progress.home, spent: progress.home.spent + price } });

export const itemsIn = (room: Room): HomeItem[] => HOME_ITEMS.filter(i => i.room === room);

const withoutSpot = (shown: readonly string[], spot: string) =>
  shown.filter(id => HOME_ITEMS.find(i => i.id === id)?.spot !== spot);

/** Puts a thing in its spot, in place of what was there. */
export const place = (shown: readonly string[], item: HomeItem): string[] => [...withoutSpot(shown, item.spot), item.id];

/** Buys a thing and puts it in the room. Changes nothing when there are too few stars or it is already owned. */
export const buyItem = (progress: Progress, item: HomeItem): Progress => {
  if (progress.home.owned.includes(item.id) || wallet(progress) < item.price) return progress;
  const paid = spend(progress, item.price);
  return { ...paid, home: { ...paid.home, owned: [...paid.home.owned, item.id], shown: place(paid.home.shown, item) } };
};

/** Puts away a thing the child owns, or puts it back. */
export const toggleItem = (progress: Progress, item: HomeItem): Progress => {
  const { home } = progress;
  if (!home.owned.includes(item.id)) return progress;
  return {
    ...progress,
    home: { ...home, shown: home.shown.includes(item.id) ? withoutSpot(home.shown, item.spot) : place(home.shown, item) },
  };
};

/* --- The garden --- */

const FLOWER_LIST = ['snowdrop', 'daisy', 'tulip', 'pansy', 'poppy', 'sunflower', 'lavender', 'rose', 'rainbow', 'starflower'] as const;
const PRODUCE_LIST = ['radish', 'lettuce', 'strawberry', 'carrot', 'tomato', 'blueberry', 'corn', 'watermelon', 'pumpkin', 'bean'] as const;
export type FlowerId = (typeof FLOWER_LIST)[number];
export type ProduceId = (typeof PRODUCE_LIST)[number];
export type PlantId = FlowerId | ProduceId;

/** Ids are saved in profiles, so they must not change. */
export const PLANT_IDS: readonly PlantId[] = [...FLOWER_LIST, ...PRODUCE_LIST];
export const isProduce = (id: PlantId): id is ProduceId => PRODUCE_LIST.some(p => p === id);

/** Where seeds are sown: flowers in the garden, vegetables and fruit in the field. */
export type Plot = 'garden' | 'field';
export const plantsIn = (plot: Plot): readonly PlantId[] => (plot === 'garden' ? FLOWER_LIST : PRODUCE_LIST);

/** Minutes are whole fives, so that the time can be set with the hands. */
export const PLANTS: Record<PlantId, { name: string; minutes: number }> = {
  snowdrop: { name: 'zvonček', minutes: 20 },
  daisy: { name: 'marjetica', minutes: 30 },
  tulip: { name: 'tulipan', minutes: 45 },
  pansy: { name: 'mačeha', minutes: 60 },
  poppy: { name: 'mak', minutes: 75 },
  sunflower: { name: 'sončnica', minutes: 90 },
  lavender: { name: 'sivka', minutes: 105 },
  rose: { name: 'vrtnica', minutes: 120 },
  rainbow: { name: 'mavrična roža', minutes: 180 },
  starflower: { name: 'zvezdna roža', minutes: 240 },
  radish: { name: 'redkvica', minutes: 15 },
  lettuce: { name: 'solata', minutes: 25 },
  strawberry: { name: 'jagoda', minutes: 40 },
  carrot: { name: 'korenček', minutes: 50 },
  tomato: { name: 'paradižnik', minutes: 80 },
  blueberry: { name: 'borovnica', minutes: 100 },
  corn: { name: 'koruza', minutes: 135 },
  watermelon: { name: 'lubenica', minutes: 150 },
  pumpkin: { name: 'buča', minutes: 210 },
  bean: { name: 'čarobni fižol', minutes: 240 },
};
export const SEED_PRICE = 3;
/** In each plot. The garden has the first beds, as in older profiles, and the field those after them. */
export const PLOT_BEDS = 6;
export const BEDS = 2 * PLOT_BEDS;
export const plotOf = (bed: number): Plot => (bed < PLOT_BEDS ? 'garden' : 'field');

/** "Vrtnica zacveti", "Koruza dozori" */
export const willBloom = (id: PlantId): string => {
  const { name } = PLANTS[id];
  return `${name[0].toUpperCase()}${name.slice(1)} ${isProduce(id) ? 'dozori' : 'zacveti'}`;
};

export interface Plant {
  flower: PlantId;
  /** Moments in milliseconds. */
  sownAt: number;
  bloomsAt: number;
  /** The child has worked out when it blooms. */
  solved: boolean;
}

export type Growth = 'sprout' | 'bud' | 'bloom';

const MINUTE = 60_000;
const FIVE_MINUTES = 5 * MINUTE;

/** Growing and cooking are counted from the last five minutes, so that the time can be set with the hands. */
export const lastFive = (now: number): number => Math.floor(now / FIVE_MINUTES) * FIVE_MINUTES;

export const sowSeed = (progress: Progress, bed: number, flower: PlantId, now: number): Progress => {
  if (bed < 0 || bed >= BEDS || !plantsIn(plotOf(bed)).includes(flower) || progress.home.beds[bed] || wallet(progress) < SEED_PRICE) return progress;
  const paid = spend(progress, SEED_PRICE);
  const sownAt = lastFive(now);
  const plant: Plant = { flower, sownAt, bloomsAt: sownAt + PLANTS[flower].minutes * MINUTE, solved: false };
  return { ...paid, home: { ...paid.home, beds: paid.home.beds.map((b, i) => (i === bed ? plant : b)) } };
};

/** A flower never withers, so nothing is lost when the child comes back later. */
export const growth = ({ sownAt, bloomsAt }: Plant, now: number): Growth =>
  now >= bloomsAt ? 'bloom' : now - sownAt >= (bloomsAt - sownAt) / 2 ? 'bud' : 'sprout';

/** Takes a flower in bloom to the vase, or what is ripe to the basket, and leaves the bed free. */
export const pickFlower = (progress: Progress, bed: number, now: number): Progress => {
  const { home } = progress;
  const plant = home.beds[bed];
  if (!plant || growth(plant, now) !== 'bloom') return progress;
  return {
    ...progress,
    home: {
      ...home,
      beds: home.beds.map((b, i) => (i === bed ? null : b)),
      picked: { ...home.picked, [plant.flower]: (home.picked[plant.flower] ?? 0) + 1 },
    },
  };
};

export const timeOf = (moment: number): Time => {
  const date = new Date(moment);
  return { hour: date.getHours(), minute: date.getMinutes() };
};

/** "čez 1 uro in 30 minut", "za 45 minut" */
export const durationAfter = (minutes: number): string =>
  durationText(minutes).replace(/\bura\b/, 'uro').replace(/\bminuta\b/, 'minuto');

export interface BloomTask {
  task: Task;
  plant: Plant;
}

export const setTask = (task: Pick<Task, 'kind' | 'target' | 'start'> & Partial<Task>): Task =>
  ({ mode: 'set', options: [], story: '', elapsed: null, scene: null, isReview: false, ...task });

export const createBloomTask = (plant: Plant): BloomTask => {
  const start = timeOf(plant.sownAt);
  return {
    plant,
    task: setTask({
      kind: 7,
      target: timeOf(plant.bloomsAt),
      start: faceTime(start),
      elapsed: { start, minutes: (plant.bloomsAt - plant.sownAt) / MINUTE },
    }),
  };
};

export const bloomRequest = ({ plant }: BloomTask): string => {
  const { minutes } = PLANTS[plant.flower];
  return `Posejano ob ${formatTime(timeOf(plant.sownAt))}. ${willBloom(plant.flower)} čez ${durationAfter(minutes)}. Kdaj bo to?`;
};

export const bloomHint = ({ plant, task }: BloomTask, answer: Time): string => {
  const { minutes } = PLANTS[plant.flower];
  const start = formatTime(timeOf(plant.sownAt));
  if (sameFace(answer, task.start)) return `Takrat je bilo posejano. Zavrti zeleni kazalec za ${durationAfter(minutes)} naprej!`;
  const circles = minutes % 60 === 0 && minutes > 60 ? ' Vsak cel krog je 1 ura.' : '';
  return `Začni pri ${start} in zavrti zeleni kazalec za ${durationAfter(minutes)} naprej.${circles}`;
};

export const solveBloom = (progress: Progress, bed: number): Progress => ({
  ...progress,
  home: { ...progress.home, beds: progress.home.beds.map((b, i) => (b && i === bed ? { ...b, solved: true } : b)) },
});

/* --- The alarm clock --- */

export interface AlarmTask {
  request: string;
  task: Task;
}

const PLANS: [plan: string, needs: string][] = [
  ['pridejo prijatelji', 'Za pripravo potrebujem'],
  ['odpelje moj avtobus', 'Za pripravo in pot potrebujem'],
  ['se začne telovadba', 'Za zajtrk in pot potrebujem'],
];

/** When Tika wants to get up: told with numbers, with words, or to be worked out. */
export const createAlarm = (): AlarmTask => {
  const kind = pick([4, SPOKEN_PHASE, BACKWARD_PHASE] as const);
  const step = kind === SPOKEN_PHASE ? 15 : 5;
  const target = { hour: pick([6, 7, 8]), minute: pick(Array.from({ length: 60 / step }, (_, i) => i * step)) };
  if (kind === BACKWARD_PHASE) {
    const minutes = pick([20, 30, 40, 45, 60]);
    const known = addMinutes(target, minutes);
    const [plan, needs] = pick(PLANS);
    return {
      request: `Jutri ob ${formatTime(known)} ${plan}. ${needs} ${minutesText(minutes)}. Kdaj naj vstanem?`,
      task: setTask({ kind, target, start: known, elapsed: { start: target, minutes } }),
    };
  }
  return {
    request: `Zbudi me jutri, ko bo ura ${kind === SPOKEN_PHASE ? spokenTime(target) : formatTime(target)}!`,
    task: setTask({ kind, target, start: { hour: pick([1, 2, 4, 10, 11]), minute: 0 } }),
  };
};

export const alarmHint = ({ task }: AlarmTask, answer: Time): string => diagnose(task, answer);

export const isAlarmSet = ({ home }: Progress, today: string): boolean => home.alarm?.day === today;

/** One alarm a day; it rings the next morning. */
export const setAlarm = (progress: Progress, { hour, minute }: Time, today: string): Progress =>
  ({ ...progress, home: { ...progress.home, alarm: { day: today, hour, minute } } });

/* --- What Tika does now --- */

export type Doing = 'sleep' | 'wake' | 'eat' | 'read' | 'garden' | 'visit';

export interface TikaNow {
  room: Room;
  doing: Doing;
  text: string;
}

/** Awake, she comes to the kitchen whenever the child opens it, so she can be fed at any time of the day. */
export const inKitchen = (tika: TikaNow): TikaNow =>
  tika.doing === 'sleep' || tika.room === 'kitchen' ? tika : { room: 'kitchen', doing: 'visit', text: 'Tika je prišla v kuhinjo. Kaj bo jedla?' };

const inMinutes = ({ hour, minute }: Time) => hour * 60 + minute;

/** The child's own times; an event that is switched off for the child keeps its usual time for Tika. */
const usualTime = (routine: Routine, id: EventId): Time => eventTime(routine, id) ?? DAY_EVENTS.find(e => e.id === id)!.time;

const DAY_MINUTES = 24 * 60;

/** She lives by the clock: the same day as the child, and up when the alarm rings. */
export const tikaNow = (now: Date, routine: Routine, { home }: Pick<Progress, 'home'>, today: string): TikaNow => {
  const time = now.getHours() * 60 + now.getMinutes();
  const { alarm } = home;
  const usualWake = usualTime(routine, 'wake');
  const wakes = alarm && alarm.day === dayBefore(today) ? alarm : usualWake;
  const sleeps = usualTime(routine, 'sleep');
  const since = (event: Time) => (time - inMinutes(event) + DAY_MINUTES) % DAY_MINUTES;
  const dayLength = (inMinutes(sleeps) - inMinutes(wakes) + DAY_MINUTES) % DAY_MINUTES;

  const awake = since(wakes);
  if (awake >= dayLength) {
    const isMorning = time < inMinutes(wakes);
    const next = isMorning ? wakes : alarm && alarm.day === today ? alarm : usualWake;
    return { room: 'bedroom', doing: 'sleep', text: `Pššš, Tika spi. Zbudi se ob ${formatTime(next)}.` };
  }
  if (awake < 20) return { room: 'bedroom', doing: 'wake', text: 'Dobro jutro! Tika je pravkar vstala.' };
  if (awake < 60) return { room: 'kitchen', doing: 'eat', text: 'Tika zajtrkuje.' };
  if (dayLength - awake <= 30) {
    return { room: 'bedroom', doing: 'read', text: `Tika bere pravljico. Spat gre ob ${formatTime(sleeps)}.` };
  }
  if (since(usualTime(routine, 'lunch')) < 40) return { room: 'kitchen', doing: 'eat', text: 'Tika je pri kosilu.' };
  if (since(usualTime(routine, 'dinner')) < 40) return { room: 'kitchen', doing: 'eat', text: 'Tika večerja.' };
  const hour = now.getHours();
  if (hour === 16 || hour === 17) return { room: 'field', doing: 'garden', text: 'Tika je na njivi in zaliva zelenjavo.' };
  if (hour === 14 || hour === 15) return { room: 'garden', doing: 'garden', text: 'Tika je na vrtu in zaliva rože.' };
  return { room: 'living', doing: 'read', text: 'Tika bere knjigo v dnevni sobi.' };
};

export type Light = 'morning' | 'day' | 'evening' | 'night';
export const lightAt = (hour: number): Light =>
  hour < 6 || hour >= 20 ? 'night' : hour < 9 ? 'morning' : hour < 17 ? 'day' : 'evening';
