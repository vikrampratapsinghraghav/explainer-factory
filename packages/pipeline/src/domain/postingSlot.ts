export interface PostTime {
  platform: string;
  publishedAt: string;
}

export interface SlotOptions {
  platform: string;
  maxPerDay: number;
  minGapMinutes: number;
  /** Local times (HH:MM) a post is due; a late run catches up on the ones it missed. */
  slots: string[];
  /** The page's day is counted in IST (UTC+5:30). */
  utcOffsetMinutes: number;
}

export type SlotDecision = { ok: true } | { ok: false; reason: string };

const DEFAULTS: SlotOptions = {
  platform: 'instagram',
  maxPerDay: 5,
  minGapMinutes: 90,
  slots: ['09:00', '12:00', '15:00', '18:00', '21:00'],
  utcOffsetMinutes: 330,
};
const MINUTE_MS = 60_000;

const localDay = (ms: number, offsetMinutes: number) =>
  new Date(ms + offsetMinutes * MINUTE_MS).toISOString().slice(0, 10);

const localClock = (ms: number, offsetMinutes: number) =>
  new Date(ms + offsetMinutes * MINUTE_MS).toISOString().slice(11, 16);

/**
 * Whether a post may go out now: at most `maxPerDay` per local day, no more than the slots
 * already due today, spaced by `minGapMinutes`.
 */
export function slotDecision(
  published: PostTime[],
  now: Date,
  options: Partial<SlotOptions> = {},
): SlotDecision {
  const opts = { ...DEFAULTS, ...options };
  const times = published
    .filter((p) => p.platform === opts.platform)
    .map((p) => Date.parse(p.publishedAt));
  const today = localDay(now.getTime(), opts.utcOffsetMinutes);
  const postedToday = times.filter((t) => localDay(t, opts.utcOffsetMinutes) === today).length;
  if (postedToday >= opts.maxPerDay)
    return { ok: false, reason: `already ${postedToday} posts today (max ${opts.maxPerDay})` };
  const clock = localClock(now.getTime(), opts.utcOffsetMinutes);
  const due = opts.slots.filter((slot) => slot <= clock).length;
  if (postedToday >= due) {
    const next = opts.slots.find((slot) => slot > clock) ?? opts.slots[0];
    return { ok: false, reason: `${postedToday} of ${due} due posts done; next slot ${next}` };
  }
  const minutesSinceLast = Math.floor((now.getTime() - Math.max(...times)) / MINUTE_MS);
  if (minutesSinceLast < opts.minGapMinutes)
    return {
      ok: false,
      reason: `last post was ${minutesSinceLast} min ago (min gap ${opts.minGapMinutes} min)`,
    };
  return { ok: true };
}
