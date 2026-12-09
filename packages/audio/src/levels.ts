import { msToSamples, samplesToMs, type AudioClip } from './clip';

export interface Segment {
  startMs: number;
  endMs: number;
}

export interface DetectOptions {
  /** A window louder than this (dBFS RMS) counts as speech. */
  thresholdDb?: number;
  windowMs?: number;
  /** Silences shorter than this are treated as pauses inside speech. */
  minSilenceMs?: number;
}

const DEFAULTS = { thresholdDb: -40, windowMs: 10, minSilenceMs: 0 };

/** RMS of consecutive windows of `windowSize` samples (last window may be shorter). */
export function rmsWindows(samples: Float32Array, windowSize: number): number[] {
  const out: number[] = [];
  for (let start = 0; start < samples.length; start += windowSize) {
    const end = Math.min(start + windowSize, samples.length);
    let sum = 0;
    for (let i = start; i < end; i++) {
      const s = samples[i] ?? 0;
      sum += s * s;
    }
    out.push(Math.sqrt(sum / (end - start)));
  }
  return out;
}

/** Spans of audible speech, in ms from the start of the clip. */
export function speechSegments(clip: AudioClip, options: DetectOptions = {}): Segment[] {
  const { thresholdDb, windowMs, minSilenceMs } = { ...DEFAULTS, ...options };
  const windowSize = Math.max(1, msToSamples(windowMs, clip.sampleRate));
  const loud = rmsWindows(clip.samples, windowSize).map((rms) => toDb(rms) > thresholdDb);

  const runs: { start: number; end: number }[] = [];
  loud.forEach((isLoud, i) => {
    if (!isLoud) return;
    const last = runs.at(-1);
    if (last && last.end === i) last.end = i + 1;
    else runs.push({ start: i, end: i + 1 });
  });

  const minSilenceWindows = minSilenceMs / windowMs;
  const merged: { start: number; end: number }[] = [];
  for (const run of runs) {
    const last = merged.at(-1);
    if (last && run.start - last.end < minSilenceWindows) last.end = run.end;
    else merged.push({ ...run });
  }

  const totalMs = samplesToMs(clip.samples.length, clip.sampleRate);
  return merged.map((run) => ({
    startMs: samplesToMs(run.start * windowSize, clip.sampleRate),
    endMs: Math.min(totalMs, samplesToMs(run.end * windowSize, clip.sampleRate)),
  }));
}

/** Cuts leading and trailing silence. Throws if the clip has no audible speech. */
export function trimSilence(clip: AudioClip, options: DetectOptions = {}): AudioClip {
  const segments = speechSegments(clip, options);
  const first = segments[0];
  const last = segments.at(-1);
  if (!first || !last) throw new Error('clip has no audible speech');
  const start = msToSamples(first.startMs, clip.sampleRate);
  const end = msToSamples(last.endMs, clip.sampleRate);
  return { sampleRate: clip.sampleRate, samples: clip.samples.slice(start, end) };
}

export interface Placement {
  startSample: number;
  endSample: number;
}

/** Joins clips with silence: `leadMs` before the first, `gapMs` between (one value, or one per boundary), `tailMs` after the last. */
export function concatWithGaps(
  clips: AudioClip[],
  { gapMs, leadMs, tailMs }: { gapMs: number | number[]; leadMs: number; tailMs: number },
): { clip: AudioClip; placements: Placement[] } {
  const first = clips[0];
  if (!first) throw new Error('nothing to join');
  const { sampleRate } = first;
  if (clips.some((c) => c.sampleRate !== sampleRate))
    throw new Error('clips have different sample rates');

  const boundaries = clips.length - 1;
  const gapList = Array.isArray(gapMs) ? gapMs : Array.from({ length: boundaries }, () => gapMs);
  if (gapList.length !== boundaries)
    throw new Error(`${gapList.length} gaps for ${boundaries} boundaries`);
  const gaps = gapList.map((ms) => msToSamples(ms, sampleRate));
  const lead = msToSamples(leadMs, sampleRate);
  const tail = msToSamples(tailMs, sampleRate);
  const speech = clips.reduce((sum, c) => sum + c.samples.length, 0);
  const samples = new Float32Array(lead + speech + gaps.reduce((sum, g) => sum + g, 0) + tail);

  const placements: Placement[] = [];
  let cursor = lead;
  clips.forEach((c, i) => {
    samples.set(c.samples, cursor);
    placements.push({ startSample: cursor, endSample: cursor + c.samples.length });
    cursor += c.samples.length + (gaps[i] ?? 0);
  });
  return { clip: { sampleRate, samples }, placements };
}

export function toDb(rms: number): number {
  return 20 * Math.log10(Math.max(rms, 1e-9));
}
