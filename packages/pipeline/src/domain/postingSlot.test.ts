import { describe, expect, it } from 'vitest';
import { slotDecision } from './postingSlot';

const post = (publishedAt: string, platform = 'instagram') => ({ platform, publishedAt });

describe('slotDecision', () => {
  it('allows a post when the day has room and the last post is old enough', () => {
    expect(slotDecision([post('2026-12-10T03:30:00Z')], new Date('2026-12-10T06:30:00Z'))).toEqual({
      ok: true,
    });
  });

  it('refuses a sixth post in one IST day', () => {
    const today = ['03:30', '06:30', '09:30', '12:30', '15:30'].map((t) =>
      post(`2026-12-10T${t}:00Z`),
    );
    const decision = slotDecision(today, new Date('2026-12-10T18:00:00Z'));
    expect(decision).toEqual({ ok: false, reason: expect.stringContaining('5 posts') });
  });

  it('counts the day in IST: 18:31 UTC is already the next day', () => {
    const today = ['03:30', '06:30', '09:30', '12:30', '15:30'].map((t) =>
      post(`2026-12-10T${t}:00Z`),
    );
    expect(slotDecision(today, new Date('2026-12-10T18:31:00Z'))).toEqual({ ok: true });
    expect(slotDecision(today, new Date('2026-12-10T18:29:00Z')).ok).toBe(false);
  });

  it('refuses a post within 90 minutes of the last one', () => {
    const decision = slotDecision([post('2026-12-10T06:00:00Z')], new Date('2026-12-10T06:30:00Z'));
    expect(decision).toEqual({ ok: false, reason: expect.stringContaining('30 min') });
  });

  it('ignores other platforms', () => {
    expect(
      slotDecision([post('2026-12-10T06:20:00Z', 'youtube')], new Date('2026-12-10T06:30:00Z')),
    ).toEqual({ ok: true });
  });
});
