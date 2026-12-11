import { describe, expect, it } from 'vitest';
import {
  countingText,
  countUp,
  drawOn,
  drift,
  flash,
  glitch,
  popIn,
  pullBack,
  pulseRing,
  pushIn,
  shake,
  slamWord,
  stampIn,
  typeOn,
  whipIn,
  whipOut,
} from './moves';

const S = 100;

describe('one-way moves start at rest and finish at their end value', () => {
  const cases: [string, (f: number) => number, number, number, number][] = [
    ['popIn', (f) => popIn(f, S), 0, 1, 30],
    ['stampIn', (f) => stampIn(f, S), 1.6, 1, 6],
    ['drawOn', (f) => drawOn(f, S, 20), 0, 1, 20],
    ['pushIn', (f) => pushIn(f, S, 18), 0, 1, 18],
    ['pullBack', (f) => pullBack(f, S, 12), 1, 0, 12],
    ['whipOut', (f) => whipOut(f, S), 0, 1, 8],
    ['whipIn', (f) => whipIn(f, S), 1, 0, 20],
    ['flash', (f) => flash(f, S), 0, 0, 6],
    ['shake', (f) => shake(f, S), 0, 0, 12],
    ['countUp', (f) => countUp(f, S, 68), 0, 68, 18],
  ];
  for (const [name, move, rest, end, frames] of cases) {
    it(name, () => {
      expect(move(S - 5)).toBeCloseTo(rest, 2);
      expect(move(S + frames)).toBeCloseTo(end, 2);
      expect(move(S + 3)).toBe(move(S + 3));
    });
  }
});

describe('popIn', () => {
  it('overshoots a little, never more than 8 %', () => {
    const peak = Math.max(...Array.from({ length: 40 }, (_, i) => popIn(S + i, S)));
    expect(peak).toBeGreaterThan(1);
    expect(peak).toBeLessThanOrEqual(1.08);
  });
});

describe('flash', () => {
  it('is full white on its first frame', () => {
    expect(flash(S, S)).toBe(1);
  });
});

describe('shake', () => {
  it('moves while it lasts', () => {
    expect(Math.abs(shake(S + 2, S))).toBeGreaterThan(0);
  });
});

describe('slamWord', () => {
  it('drops in from above, big and transparent, and lands', () => {
    const before = slamWord(S, S);
    const after = slamWord(S + 10, S);
    expect(before.scale).toBeGreaterThan(1);
    expect(before.opacity).toBe(0);
    expect(before.y).toBeLessThan(0);
    expect(after).toEqual({ scale: 1, opacity: 1, y: 0 });
  });
});

describe('typeOn', () => {
  it('reveals characters at the given speed and stops at the end', () => {
    expect(typeOn(S, S, 10)).toBe(0);
    expect(typeOn(S + 6, S, 10, 30)).toBe(6);
    expect(typeOn(S + 60, S, 10)).toBe(10);
  });
});

describe('drift', () => {
  it('stays within its bounds and is repeatable', () => {
    for (const seed of ['a', 'myth', 'number']) {
      for (let f = 0; f < 3000; f += 7) {
        const d = drift(f, seed);
        expect(Math.abs(d.x)).toBeLessThanOrEqual(14);
        expect(Math.abs(d.y)).toBeLessThanOrEqual(14);
        expect(Math.abs(d.rotate)).toBeLessThanOrEqual(0.6);
      }
    }
    expect(drift(42, 'a')).toEqual(drift(42, 'a'));
    expect(drift(42, 'a')).not.toEqual(drift(42, 'b'));
  });
});

describe('glitch', () => {
  it('is on for six frames then off', () => {
    expect(glitch(S - 1, S, 'x').on).toBe(false);
    expect(glitch(S + 2, S, 'x').on).toBe(true);
    expect(glitch(S + 6, S, 'x')).toEqual({ dx: 0, on: false });
  });
});

describe('pulseRing', () => {
  it('grows and fades out', () => {
    expect(pulseRing(S, S)).toEqual({ scale: 1, opacity: 0.8 });
    expect(pulseRing(S + 24, S)).toEqual({ scale: 2.2, opacity: 0 });
    expect(pulseRing(S - 1, S).opacity).toBe(0);
  });
});

describe('countUp', () => {
  it('never goes down', () => {
    let last = -1;
    for (let f = S - 2; f < S + 25; f++) {
      const v = countUp(f, S, 68);
      expect(v).toBeGreaterThanOrEqual(last);
      last = v;
    }
  });
});

describe('countingText', () => {
  it('counts the number inside a word and keeps its symbols', () => {
    expect(countingText('$68M+', S - 1, S)).toBe('$0M+');
    expect(countingText('$68M+', S + 30, S)).toBe('$68M+');
  });

  it('keeps thousands separators', () => {
    expect(countingText('1,611', S + 30, S)).toBe('1,611');
    expect(countingText('1,611', S - 1, S)).toBe('0');
  });

  it('leaves decimals and words without numbers alone', () => {
    expect(countingText('2.5x', S, S)).toBe('2.5x');
    expect(countingText('number', S, S)).toBe('number');
  });
});
