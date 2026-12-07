import { describe, expect, it } from 'vitest';
import { curveBetween, edgePoint, pointOnCurve } from './geometry';

describe('edgePoint', () => {
  it('leaves a box through the side facing the target', () => {
    expect(edgePoint({ x: 0, y: 0 }, { w: 200, h: 100 }, { x: 1000, y: 0 })).toEqual({
      x: 100,
      y: 0,
    });
    expect(edgePoint({ x: 0, y: 0 }, { w: 200, h: 100 }, { x: 0, y: -1000 })).toEqual({
      x: 0,
      y: -50,
    });
  });

  it('adds the gap so lines stop short of the outline', () => {
    expect(edgePoint({ x: 0, y: 0 }, { w: 200, h: 100 }, { x: 1000, y: 0 }, 20)).toEqual({
      x: 120,
      y: 0,
    });
  });
});

describe('curveBetween', () => {
  it('starts and ends on the two box edges and bends upward', () => {
    const c = curveBetween(
      { x: 0, y: 500 },
      { w: 200, h: 200 },
      { x: 600, y: 500 },
      { w: 200, h: 200 },
      0,
    );
    expect(c.start).toEqual({ x: 100, y: 500 });
    expect(c.end).toEqual({ x: 500, y: 500 });
    expect(c.control.y).toBeLessThan(500);
    expect(pointOnCurve(c, 0)).toEqual(c.start);
    expect(pointOnCurve(c, 1)).toEqual(c.end);
  });
});
