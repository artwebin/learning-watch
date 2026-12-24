import { pick, shuffle } from './gameEngine';

export const WEEKDAYS = ['ponedeljek', 'torek', 'sreda', 'četrtek', 'petek', 'sobota', 'nedelja'];
export const MONTHS = [
  'januar', 'februar', 'marec', 'april', 'maj', 'junij', 'julij', 'avgust', 'september', 'oktober', 'november', 'december',
];
export const SEASONS = ['pomlad', 'poletje', 'jesen', 'zima'];
export const SEASON_EMOJI: Record<string, string> = { pomlad: '🌷', poletje: '☀️', jesen: '🍂', zima: '⛄' };

/** "za sredo, pred torkom" */
const AFTER_DAY = ['ponedeljkom', 'torkom', 'sredo', 'četrtkom', 'petkom', 'soboto', 'nedeljo'];
const AFTER_MONTH = [
  'januarjem', 'februarjem', 'marcem', 'aprilom', 'majem', 'junijem', 'julijem', 'avgustom', 'septembrom', 'oktobrom', 'novembrom', 'decembrom',
];
const AFTER_SEASON = ['pomladjo', 'poletjem', 'jesenjo', 'zimo'];

/** 0 is Monday. */
export const weekdayIndex = (date: Date): number => (date.getDay() + 6) % 7;

export const seasonOf = (date: Date): string => {
  const day = (date.getMonth() + 1) * 100 + date.getDate();
  if (day >= 1221 || day < 320) return 'zima';
  if (day < 621) return 'pomlad';
  return day < 923 ? 'poletje' : 'jesen';
};

/** Weeks of a month, Monday first; null where the days of another month would be. */
export const monthGrid = (year: number, month: number): (number | null)[] => {
  const before = weekdayIndex(new Date(year, month, 1));
  const length = new Date(year, month + 1, 0).getDate();
  return Array.from({ length: Math.ceil((before + length) / 7) * 7 }, (_, i) => {
    const day = i - before + 1;
    return day >= 1 && day <= length ? day : null;
  });
};

export interface CalendarQuestion {
  text: string;
  options: string[];
  answer: string;
  hint: string;
}

const wrap = (n: number, length: number) => (n + length) % length;

/** The answer with its neighbours, which are the usual mistakes. */
const nearby = (names: string[], index: number): string[] => {
  const others = shuffle([-2, -1, 1, 2]).slice(0, 3).map(step => names[wrap(index + step, names.length)]);
  return shuffle([names[index], ...others]);
};

const inOrder = (names: string[], around: number): string =>
  `Povej po vrsti: ${[-1, 0].map(s => names[wrap(around + s, names.length)]).join(', ')} ...`;

const dayQuestion = (): CalendarQuestion => {
  const index = Math.floor(Math.random() * 7);
  const isNext = Math.random() < 0.6;
  const answer = wrap(index + (isNext ? 1 : -1), 7);
  return {
    text: `Kateri dan pride ${isNext ? 'za' : 'pred'} ${AFTER_DAY[index]}?`,
    options: nearby(WEEKDAYS, answer),
    answer: WEEKDAYS[answer],
    hint: isNext ? inOrder(WEEKDAYS, index) : `Povej vse dni po vrsti: ${WEEKDAYS.join(', ')}.`,
  };
};

const todayQuestion = (today: Date): CalendarQuestion => {
  const index = weekdayIndex(today);
  const isNext = Math.random() < 0.6;
  const answer = wrap(index + (isNext ? 1 : -1), 7);
  return {
    text: `Danes je ${WEEKDAYS[index]}. Kateri dan ${isNext ? 'bo jutri' : 'je bil včeraj'}?`,
    options: nearby(WEEKDAYS, answer),
    answer: WEEKDAYS[answer],
    hint: 'Poglej na koledar. Današnji dan je obarvan.',
  };
};

const monthQuestion = (): CalendarQuestion => {
  const index = Math.floor(Math.random() * 12);
  const isNext = Math.random() < 0.6;
  const answer = wrap(index + (isNext ? 1 : -1), 12);
  return {
    text: `Kateri mesec pride ${isNext ? 'za' : 'pred'} ${AFTER_MONTH[index]}?`,
    options: nearby(MONTHS, answer),
    answer: MONTHS[answer],
    hint: isNext ? inOrder(MONTHS, index) : `Povej vse mesece po vrsti: ${MONTHS.join(', ')}.`,
  };
};

/** Months in which a season begins belong to two seasons, so they are never asked. */
const SEASON_MONTHS: Record<string, number[]> = { zima: [0, 1], pomlad: [3, 4], poletje: [6, 7], jesen: [9, 10] };

const seasonQuestion = (): CalendarQuestion => {
  if (Math.random() < 0.4) {
    const index = Math.floor(Math.random() * 4);
    return {
      text: `Kateri letni čas pride za ${AFTER_SEASON[index]}?`,
      options: shuffle(SEASONS),
      answer: SEASONS[wrap(index + 1, 4)],
      hint: 'Povej po vrsti: pomlad, poletje, jesen, zima. Potem se začne znova.',
    };
  }
  const answer = pick(SEASONS);
  const hints: Record<string, string> = {
    zima: 'Takrat je mrzlo in lahko sneži.', pomlad: 'Takrat zacvetijo prve rože.',
    poletje: 'Takrat je najbolj vroče in so dolge počitnice.', jesen: 'Takrat z dreves odpada listje.',
  };
  return {
    text: `V katerem letnem času je mesec ${MONTHS[pick(SEASON_MONTHS[answer])]}?`,
    options: shuffle(SEASONS),
    answer,
    hint: hints[answer],
  };
};

const countQuestion = (): CalendarQuestion => pick([
  { text: 'Koliko dni ima teden?', options: ['5', '6', '7', '10'], answer: '7', hint: `Preštej: ${WEEKDAYS.join(', ')}.` },
  { text: 'Koliko mesecev ima leto?', options: ['7', '10', '12', '24'], answer: '12', hint: `Preštej: ${MONTHS.join(', ')}.` },
  { text: 'Koliko letnih časov ima leto?', options: ['2', '4', '7', '12'], answer: '4', hint: 'Preštej: pomlad, poletje, jesen, zima.' },
]);

export const createCalendarQuestion = (today: Date, previous?: string): CalendarQuestion => {
  const kinds = [dayQuestion, dayQuestion, () => todayQuestion(today), monthQuestion, monthQuestion, seasonQuestion, seasonQuestion, countQuestion];
  let question = pick(kinds)();
  while (question.text === previous) question = pick(kinds)();
  return question;
};
