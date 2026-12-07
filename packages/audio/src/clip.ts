/** Mono audio as floats in [-1, 1]. */
export interface AudioClip {
  sampleRate: number;
  samples: Float32Array;
}

export function clipDurationMs(clip: AudioClip): number {
  return (clip.samples.length / clip.sampleRate) * 1000;
}

export function samplesToMs(sampleCount: number, sampleRate: number): number {
  return (sampleCount / sampleRate) * 1000;
}

export function msToSamples(ms: number, sampleRate: number): number {
  return Math.round((ms / 1000) * sampleRate);
}
