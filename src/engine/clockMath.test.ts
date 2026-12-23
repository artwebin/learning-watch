import { describe, expect, it } from 'vitest';
import { dragHourHand, dragMinuteHand, hourHandAngle, pointerAngle, sameFace } from './clockMath';

describe('hour hand', () => {
  it('reads every time correctly when placed exactly where it belongs', () => {
    for (let hour = 1; hour <= 12; hour++) {
      for (let minute = 0; minute < 60; minute++) {
        const other = { hour: (hour % 12) + 1, minute };
        expect(dragHourHand(other, hourHandAngle({ hour, minute }))).toEqual({ hour, minute });
      }
    }
  });

  it('tolerates an imprecise drag of up to 14 degrees', () => {
    for (const off of [-14, 14]) {
      expect(dragHourHand({ hour: 8, minute: 55 }, 117.5 + off)).toEqual({ hour: 3, minute: 55 });
    }
  });
});

describe('minute hand', () => {
  it('moves the hour hand along with it', () => {
    const time = dragMinuteHand({ hour: 3, minute: 15 }, 270, 5);
    expect(time).toEqual({ hour: 3, minute: 45 });
    expect(hourHandAngle(time)).toBe(112.5);
  });

  it('carries into the next and the previous hour across 12', () => {
    expect(dragMinuteHand({ hour: 3, minute: 55 }, 0, 5)).toEqual({ hour: 4, minute: 0 });
    expect(dragMinuteHand({ hour: 12, minute: 55 }, 358, 5)).toEqual({ hour: 1, minute: 0 });
    expect(dragMinuteHand({ hour: 1, minute: 0 }, 330, 5)).toEqual({ hour: 12, minute: 55 });
  });

  it('snaps to the interval', () => {
    expect(dragMinuteHand({ hour: 3, minute: 0 }, 64, 5).minute).toBe(10);
  });
});

it('measures the angle clockwise from 12', () => {
  expect(pointerAngle(0, -1)).toBeCloseTo(0);
  expect(pointerAngle(1, 0)).toBeCloseTo(90);
  expect(pointerAngle(0, 1)).toBeCloseTo(180);
  expect(pointerAngle(-1, 0)).toBeCloseTo(270);
});

it('treats 12- and 24-hour times as the same face', () => {
  expect(sameFace({ hour: 15, minute: 20 }, { hour: 3, minute: 20 })).toBe(true);
  expect(sameFace({ hour: 12, minute: 0 }, { hour: 1, minute: 0 })).toBe(false);
});
