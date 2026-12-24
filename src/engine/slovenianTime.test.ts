import { expect, it } from 'vitest';
import { durationText, numberWord, spokenTime, toSpeech } from './slovenianTime';

it.each([
  [3, 0, 'tri'],
  [1, 0, 'ena'],
  [2, 0, 'dve'],
  [3, 5, 'pet čez tri'],
  [1, 10, 'deset čez eno'],
  [3, 15, 'četrt na štiri'],
  [12, 15, 'četrt na eno'],
  [1, 15, 'četrt na dve'],
  [3, 20, 'dvajset čez tri'],
  [3, 25, 'pet do pol štirih'],
  [3, 30, 'pol štirih'],
  [12, 30, 'pol enih'],
  [6, 30, 'pol sedmih'],
  [7, 30, 'pol osmih'],
  [11, 30, 'pol dvanajstih'],
  [3, 35, 'pet čez pol štirih'],
  [3, 40, 'dvajset do štirih'],
  [3, 45, 'tri četrt na štiri'],
  [4, 50, 'deset do petih'],
  [12, 55, 'pet do enih'],
  [15, 30, 'pol štirih'],
  [23, 45, 'tri četrt na dvanajst'],
  [3, 17, 'tri in sedemnajst minut'],
  [2, 1, 'dve in ena minuta'],
  [5, 2, 'pet in dve minuti'],
  [5, 4, 'pet in štiri minute'],
  [5, 52, 'pet in dvainpetdeset minut'],
])('%i:%i is "%s"', (hour, minute, words) => {
  expect(spokenTime({ hour, minute })).toBe(words);
});

it('spells numbers', () => {
  expect([0, 14, 20, 21, 25, 44, 60].map(numberWord)).toEqual([
    'nič', 'štirinajst', 'dvajset', 'enaindvajset', 'petindvajset', 'štiriinštirideset', 'šestdeset',
  ]);
});

it('makes written text ready for reading aloud', () => {
  expect(toSpeech('Pouk se začne ob 8:15 in traja 45 minut.')).toBe('Pouk se začne ob osmih petnajst in traja 45 minut.');
  expect(toSpeech('Zdaj je 14:00. Čez 30 minut')).toBe('Zdaj je štirinajst. Čez 30 minut');
  expect(toSpeech('Nastavi uro na 7:05.')).toBe('Nastavi uro na sedem nič pet.');
  expect(toSpeech('»Pol štirih« je 3:30! 🕒')).toBe('Pol štirih je tri trideset!');
  expect(toSpeech('5 = 2 + 3')).toBe('5 je 2 plus 3');
  expect(toSpeech('16 − 12 = 4')).toBe('16 minus 12 je 4');
  expect(toSpeech('Koliko časa mine od 14:40 do 15:00?')).toBe('Koliko časa mine od štirinajstih štirideset do petnajstih?');
});

it('tells how long something takes', () => {
  expect([5, 45, 60, 75, 120, 200].map(durationText)).toEqual([
    '5 minut', '45 minut', '1 ura', '1 ura in 15 minut', '2 uri', '3 ure in 20 minut',
  ]);
});
