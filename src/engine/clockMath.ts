export type Hand = 'hour' | 'minute';

/** Clock time. Hours may be 1-12 or 13-23; an analog face shows both the same way. */
export interface Time {
  hour: number;
  minute: number;
}

const HALF_DAY = 12 * 60;

/** Numbers 1-12 on an old clock face, the first one at index 0. */
export const ROMAN = ['I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII', 'IX', 'X', 'XI', 'XII'];

const mod = (n: number, m: number) => ((n % m) + m) % m;

/** Minutes past 12 on a 12-hour face (0-719). */
export const toFaceMinutes = ({ hour, minute }: Time): number => mod(hour * 60 + minute, HALF_DAY);

const fromFaceMinutes = (total: number): Time => {
  const t = mod(total, HALF_DAY);
  return { hour: Math.floor(t / 60) || 12, minute: t % 60 };
};

/** Same position of the hands, so 3:20 and 15:20 are equal. */
export const sameFace = (a: Time, b: Time): boolean => toFaceMinutes(a) === toFaceMinutes(b);

/** Minutes the clock was moved on from the start; negative when it was turned back. */
export const minutesMoved = (start: Time, now: Time): number => {
  const moved = mod(toFaceMinutes(now) - toFaceMinutes(start), HALF_DAY);
  return moved > HALF_DAY / 2 ? moved - HALF_DAY : moved;
};

/** The time on a 24-hour clock this many minutes later, or earlier when negative. */
export const addMinutes = ({ hour, minute }: Time, minutes: number): Time => {
  const total = mod(hour * 60 + minute + minutes, 2 * HALF_DAY);
  return { hour: Math.floor(total / 60), minute: total % 60 };
};

/** 15:20 as the hands show it: 3:20. */
export const faceTime = (time: Time): Time => fromFaceMinutes(toFaceMinutes(time));

/** What a clock in a mirror seems to show: 3:20 looks like 8:40. */
export const mirrorTime = (time: Time): Time => fromFaceMinutes(-toFaceMinutes(time));

export const minuteHandAngle = ({ minute }: Time): number => minute * 6;

/** The hour hand creeps forward with the minutes, as on a real clock. */
export const hourHandAngle = (time: Time): number => toFaceMinutes(time) / 2;

/** Angle of a point around the centre, clockwise from 12 o'clock (0-360). */
export const pointerAngle = (dx: number, dy: number): number =>
  mod(Math.atan2(dy, dx) * (180 / Math.PI) + 90, 360);

/**
 * Drag the minute hand to an angle. The hour hand follows, and passing 12
 * moves the clock into the next or the previous hour.
 */
export const dragMinuteHand = (time: Time, angle: number, snapMinutes: number): Time => {
  const minute = mod(Math.round(angle / 6 / snapMinutes) * snapMinutes, 60);
  let delta = mod(minute - time.minute, 60);
  if (delta > 30) delta -= 60; // shorter way round
  return fromFaceMinutes(toFaceMinutes(time) + delta);
};

/**
 * Drag the hour hand to an angle. The minutes stay; the hour chosen is the one
 * whose correct position for those minutes is closest to the pointer.
 */
export const dragHourHand = (time: Time, angle: number): Time => {
  const hour = mod(Math.round((angle - time.minute / 2) / 30), 12);
  return { hour: hour || 12, minute: time.minute };
};
