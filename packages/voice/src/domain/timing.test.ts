import { TimingSchema } from '@ef/core';
import { describe, expect, it } from 'vitest';
import { buildTiming } from './timing';

describe('buildTiming', () => {
  it('converts sample placements to ms and produces a valid Timing', () => {
    const timing = buildTiming(
      [
        { id: 'a', caption: 'A' },
        { id: 'b', caption: 'B' },
      ],
      [
        { startSample: 1000, endSample: 21000 },
        { startSample: 30000, endSample: 40000 },
      ],
      20000,
      44000,
    );
    expect(timing.phrases).toEqual([
      { id: 'a', caption: 'A', startMs: 50, endMs: 1050 },
      { id: 'b', caption: 'B', startMs: 1500, endMs: 2000 },
    ]);
    expect(timing.durationMs).toBe(2200);
    expect(TimingSchema.safeParse(timing).success).toBe(true);
  });

  it('fails loudly when counts differ', () => {
    expect(() => buildTiming([{ id: 'a', caption: 'A' }], [], 20000, 0)).toThrow('1 phrases but 0');
  });
});
