import type { Time } from './clockMath';

const UNITS = [
  'nič', 'ena', 'dva', 'tri', 'štiri', 'pet', 'šest', 'sedem', 'osem', 'devet', 'deset',
  'enajst', 'dvanajst', 'trinajst', 'štirinajst', 'petnajst', 'šestnajst', 'sedemnajst',
  'osemnajst', 'devetnajst',
];
const TENS = ['', '', 'dvajset', 'trideset', 'štirideset', 'petdeset', 'šestdeset'];

/** Numbers 0-69, counted: ena, dva, tri ... petindvajset. */
export const numberWord = (n: number): string => {
  if (n < 20) return UNITS[n];
  const tens = TENS[Math.floor(n / 10)];
  return n % 10 === 0 ? tens : `${UNITS[n % 10]}in${tens}`;
};

/** "Ura je ena, dve, tri ..." */
const hourNominative = (hour: number) => (hour === 2 ? 'dve' : numberWord(hour));

/** "četrt na eno, dve ...", "pet čez eno, dve ..." */
const hourAccusative = (hour: number) => (hour === 1 ? 'eno' : hourNominative(hour));

const IRREGULAR_IH: Record<number, string> = {
  1: 'enih', 2: 'dveh', 3: 'treh', 4: 'štirih', 7: 'sedmih', 8: 'osmih',
};

/** "pol enih, dveh ...", "ob enih, dveh ..." */
const hourIh = (hour: number) => IRREGULAR_IH[hour] ?? `${numberWord(hour)}ih`;

const minutesCounted = (n: number) => {
  if (n === 1) return 'ena minuta';
  if (n === 2) return 'dve minuti';
  return `${numberWord(n)} ${n === 3 || n === 4 ? 'minute' : 'minut'}`;
};

/** "nastavi na 1 minuto, 2 minuti, 3 minute, 5 minut" */
export const minutesText = (n: number): string => {
  const end = n % 100;
  return `${n} ${end === 1 ? 'minuto' : end === 2 ? 'minuti' : end === 3 || end === 4 ? 'minute' : 'minut'}`;
};

/** How long something takes: "45 minut", "1 ura in 30 minut", "2 uri". */
export const durationText = (minutes: number): string => {
  const hours = Math.floor(minutes / 60);
  const end = hours % 100;
  const hoursText = `${hours} ${end === 1 ? 'ura' : end === 2 ? 'uri' : end === 3 || end === 4 ? 'ure' : 'ur'}`;
  const rest = minutes % 60;
  const restText = minutesText(rest).replace('minuto', 'minuta');
  if (hours === 0) return restText;
  return rest === 0 ? hoursText : `${hoursText} in ${restText}`;
};

/** How the time is said in everyday Slovenian: 3:15 is "četrt na štiri". */
export const spokenTime = ({ hour, minute }: Time): string => {
  const now = hour % 12 || 12;
  const next = (now % 12) + 1;

  switch (minute) {
    case 0: return hourNominative(now);
    case 5: return `pet čez ${hourAccusative(now)}`;
    case 10: return `deset čez ${hourAccusative(now)}`;
    case 15: return `četrt na ${hourAccusative(next)}`;
    case 20: return `dvajset čez ${hourAccusative(now)}`;
    case 25: return `pet do pol ${hourIh(next)}`;
    case 30: return `pol ${hourIh(next)}`;
    case 35: return `pet čez pol ${hourIh(next)}`;
    case 40: return `dvajset do ${hourIh(next)}`;
    case 45: return `tri četrt na ${hourAccusative(next)}`;
    case 50: return `deset do ${hourIh(next)}`;
    case 55: return `pet do ${hourIh(next)}`;
    default: return `${hourNominative(now)} in ${minutesCounted(minute)}`;
  }
};

const minuteDigits = (minute: number) => {
  if (minute === 0) return '';
  return minute < 10 ? ` nič ${numberWord(minute)}` : ` ${numberWord(minute)}`;
};

/** Rewrites written times and signs so that a voice reads them properly. */
export const toSpeech = (text: string): string =>
  text
    .replace(/\b((?:ob|od|do) )?(\d{1,2}):(\d{2})/gi, (_, at: string | undefined, h: string, m: string) =>
      `${at ? `${at}${hourIh(Number(h))}` : hourNominative(Number(h))}${minuteDigits(Number(m))}`)
    .replace(/ = /g, ' je ')
    .replace(/ \+ /g, ' plus ')
    .replace(/ − /g, ' minus ')
    .replace(/[»«\p{Extended_Pictographic}\uFE0F]/gu, '')
    .replace(/\s+/g, ' ')
    .trim();
