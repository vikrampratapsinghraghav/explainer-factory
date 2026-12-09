export interface PostTime {
  platform: string;
  publishedAt: string;
}

export interface SlotOptions {
  platform: string;
  maxPerDay: number;
  minGapMinutes: number;
  /** The page's day is counted in IST (UTC+5:30). */
  utcOffsetMinutes: number;
}

export type SlotDecision = { ok: true } | { ok: false; reason: string };

const DEFAULTS: SlotOptions = {
  platform: 'instagram',
  maxPerDay: 5,
  minGapMinutes: 90,
  utcOffsetMinutes: 330,
};
const MINUTE_MS = 60_000;

const localDay = (ms: number, offsetMinutes: number) =>
  new Date(ms + offsetMinutes * MINUTE_MS).toISOString().slice(0, 10);

/** Whether a post may go out now: at most `maxPerDay` per local day, spaced by `minGapMinutes`. */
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
  const minutesSinceLast = Math.floor((now.getTime() - Math.max(...times)) / MINUTE_MS);
  if (minutesSinceLast < opts.minGapMinutes)
    return {
      ok: false,
      reason: `last post was ${minutesSinceLast} min ago (min gap ${opts.minGapMinutes} min)`,
    };
  return { ok: true };
}
