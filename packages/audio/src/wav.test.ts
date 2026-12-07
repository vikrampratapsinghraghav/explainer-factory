import { describe, expect, it } from 'vitest';
import { makeClip } from './testing';
import { decodeWav, encodeWav } from './wav';

describe('wav codec', () => {
  it('round-trips a clip within 16-bit precision', () => {
    const clip = makeClip([{ toneMs: 50 }, { silenceMs: 20 }]);
    const decoded = decodeWav(encodeWav(clip));
    expect(decoded.sampleRate).toBe(clip.sampleRate);
    expect(decoded.samples.length).toBe(clip.samples.length);
    const maxError = Math.max(
      ...clip.samples.map((s, i) => Math.abs(s - (decoded.samples[i] ?? 0))),
    );
    expect(maxError).toBeLessThan(1 / 16000);
  });

  it('downmixes stereo to mono', () => {
    const bytes = encodeWav({ sampleRate: 8000, samples: new Float32Array([0.5, -0.5]) });
    const view = new DataView(bytes.buffer);
    view.setUint16(22, 2, true); // pretend it is one stereo frame
    expect(decodeWav(bytes).samples.length).toBe(1);
    expect(decodeWav(bytes).samples[0]).toBeCloseTo(0, 3);
  });

  it('gives clear errors for truncated files', () => {
    expect(() => decodeWav(new Uint8Array(4))).toThrow('not a RIFF/WAVE file');
    const bytes = encodeWav({ sampleRate: 8000, samples: new Float32Array(4) });
    expect(() => decodeWav(bytes.slice(0, 30))).toThrow('fmt chunk is truncated');
  });

  it('rejects non-WAV bytes', () => {
    expect(() => decodeWav(new Uint8Array(44))).toThrow('not a RIFF/WAVE file');
  });
});
