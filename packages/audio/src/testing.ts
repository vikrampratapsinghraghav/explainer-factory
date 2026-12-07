import { msToSamples, type AudioClip } from './clip';

/** Test helper: a clip of tone/silence parts, e.g. [{ silenceMs: 100 }, { toneMs: 500 }]. */
export function makeClip(
  parts: ({ silenceMs: number } | { toneMs: number; amplitude?: number })[],
  sampleRate = 22050,
): AudioClip {
  const chunks = parts.map((part) => {
    if ('silenceMs' in part) return new Float32Array(msToSamples(part.silenceMs, sampleRate));
    const tone = new Float32Array(msToSamples(part.toneMs, sampleRate));
    const amplitude = part.amplitude ?? 0.5;
    for (let i = 0; i < tone.length; i++)
      tone[i] = amplitude * Math.sin((2 * Math.PI * 220 * i) / sampleRate);
    return tone;
  });
  const samples = new Float32Array(chunks.reduce((n, c) => n + c.length, 0));
  let offset = 0;
  for (const chunk of chunks) {
    samples.set(chunk, offset);
    offset += chunk.length;
  }
  return { sampleRate, samples };
}
