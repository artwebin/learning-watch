import { describe, expect, it } from 'vitest';
import { PHASES } from './gameEngine';
import { mapLayout } from './mapLayout';

const COUNT = PHASES.length;

describe('mapLayout', () => {
  it.each([[1480, 700], [1900, 800], [1280, 780]])('shows the whole world at once on %i x %i', (width, height) => {
    expect(mapLayout(COUNT, width, height).height).toBe(height);
  });

  it.each([[390, 560], [360, 380], [780, 180], [820, 900], [1480, 700]])('keeps islands large, apart and on the screen on %i x %i', (width, height) => {
    const { size, spots, height: full } = mapLayout(COUNT, width, height);
    expect(size).toBeGreaterThanOrEqual(150);
    spots.forEach(({ x, y }, i) => {
      expect(x - size / 2).toBeGreaterThanOrEqual(-1);
      expect(x + size / 2).toBeLessThanOrEqual(width + 1);
      expect(y - size * 0.45).toBeGreaterThanOrEqual(-1);
      expect(y + size * 0.45).toBeLessThanOrEqual(full);
      for (const other of spots.slice(i + 1)) {
        expect(Math.abs(other.x - x) >= size - 1 || Math.abs(other.y - y) >= size * 0.9 - 1).toBe(true);
      }
    });
  });

  it('turns around at the end of a row, so the next island is always a neighbour', () => {
    const { spots, size } = mapLayout(COUNT, 390, 560);
    expect(spots[1].x).toBe(spots[2].x);
    expect(spots[2].y - spots[1].y).toBeGreaterThan(size * 0.9);
  });

  it('knows the places left over in the last row', () => {
    const { spots, empty } = mapLayout(13, 390, 560);
    expect(empty).toHaveLength(1);
    expect(spots.length + empty.length).toBe(14);
  });
});
