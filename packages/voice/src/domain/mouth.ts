import type { AudioClip } from '@ef/audio';
import type { Mouth } from '@ef/core';

/** Loudness per video frame, scaled so the loudest frame is 1. */
export function buildMouth(clip: AudioClip, fps: number): Mouth {
  const { samples, sampleRate } = clip;
  const frameCount = Math.ceil((samples.length * fps) / sampleRate);
  const rms: number[] = [];
  for (let frame = 0; frame < frameCount; frame++) {
    // Boundaries from the exact frame time, so fps values that don't divide the rate never drift.
    const start = Math.round((frame * sampleRate) / fps);
    const end = Math.min(samples.length, Math.round(((frame + 1) * sampleRate) / fps));
    let sum = 0;
    for (let i = start; i < end; i++) sum += (samples[i] ?? 0) ** 2;
    rms.push(end > start ? Math.sqrt(sum / (end - start)) : 0);
  }
  const peak = Math.max(0, ...rms);
  return {
    fps,
    frames: rms.map((value) => (peak > 0 ? Math.round((value / peak) * 1000) / 1000 : 0)),
  };
}
