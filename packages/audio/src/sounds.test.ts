import { describe, expect, it } from 'vitest';
import { clipDurationMs } from './clip';
import { rmsWindows } from './levels';
import { SFX_NAMES, synthesizeMusicBed, synthesizeMusicBed2, synthesizeSfx } from './sounds';

const peak = (s: Float32Array) => s.reduce((m, v) => Math.max(m, Math.abs(v)), 0);

describe('synthesizeSfx', () => {
  it.each(SFX_NAMES)('makes a short, audible, unclipped "%s"', (name) => {
    const clip = synthesizeSfx(name, 44100);
    expect(clipDurationMs(clip)).toBeGreaterThan(30);
    expect(clipDurationMs(clip)).toBeLessThan(1000);
    expect(peak(clip.samples)).toBeGreaterThan(0.3);
    expect(peak(clip.samples)).toBeLessThanOrEqual(0.9);
  });

  it('is identical on every call (renders are deterministic)', () => {
    expect(synthesizeSfx('whoosh', 44100).samples).toEqual(synthesizeSfx('whoosh', 44100).samples);
  });

  it('fades to silence at the end, so it never clicks', () => {
    const { samples } = synthesizeSfx('ding', 44100);
    expect(peak(samples.slice(-200))).toBeLessThan(0.02);
  });
});

describe('Circuit 2.0 effects', () => {
  it.each([
    ['riser', 950],
    ['impact', 500],
    ['swipe', 350],
    ['glitch', 250],
    ['softTick', 60],
  ] as const)('"%s" lasts %i ms and peaks at the effect level', (name, ms) => {
    const clip = synthesizeSfx(name, 44100);
    expect(clipDurationMs(clip)).toBeCloseTo(ms, -1);
    expect(peak(clip.samples)).toBeCloseTo(0.8, 2);
  });

  it('builds the riser up: louder at the end than at the start', () => {
    const { samples } = synthesizeSfx('riser', 44100);
    const windows = rmsWindows(samples, 4410);
    expect(windows.at(-2) ?? 0).toBeGreaterThan((windows[1] ?? 0) * 2);
  });
});

describe('synthesizeMusicBed2', () => {
  it('is a 16 s loop with a steady pulse and quiet loop edges', () => {
    const clip = synthesizeMusicBed2(22050);
    expect(clipDurationMs(clip)).toBeCloseTo(16000, -1);
    expect(peak(clip.samples)).toBeLessThanOrEqual(0.7);
    const edge = 441;
    expect(peak(clip.samples.slice(0, edge))).toBeLessThan(0.2);
    expect(peak(clip.samples.slice(-edge))).toBeLessThan(0.2);
    const quietest = Math.min(...rmsWindows(clip.samples.slice(22050, -22050), 2205));
    expect(quietest).toBeGreaterThan(0.005);
  });

  it('is identical on every call', () => {
    expect(synthesizeMusicBed2(8000).samples).toEqual(synthesizeMusicBed2(8000).samples);
  });
});

describe('synthesizeMusicBed', () => {
  it('is a soft loop of the requested length with no silent gaps', () => {
    const clip = synthesizeMusicBed(22050, 16);
    expect(clipDurationMs(clip)).toBeCloseTo(16000, -1);
    expect(peak(clip.samples)).toBeLessThanOrEqual(0.7);
    const quietest = Math.min(...rmsWindows(clip.samples.slice(22050, -22050), 2205));
    expect(quietest).toBeGreaterThan(0.005);
  });

  it('starts and ends quietly so the loop point is smooth', () => {
    const { samples } = synthesizeMusicBed(22050, 16);
    const edge = 441; // 20 ms
    expect(peak(samples.slice(0, edge))).toBeLessThan(0.2);
    expect(peak(samples.slice(-edge))).toBeLessThan(0.2);
  });
});
