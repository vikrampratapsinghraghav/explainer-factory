import type { AudioClip } from './clip';

const PCM = 1;
// WAVE_FORMAT_EXTENSIBLE; with 16 bits it carries plain PCM in practice.
const EXTENSIBLE = 0xfffe;

/** Decodes 16-bit PCM WAV (mono or multi-channel, downmixed to mono). */
export function decodeWav(bytes: Uint8Array): AudioClip {
  const view = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength);
  if (view.byteLength < 12 || readTag(view, 0) !== 'RIFF' || readTag(view, 8) !== 'WAVE') {
    throw new Error('not a RIFF/WAVE file');
  }
  let format:
    { channels: number; sampleRate: number; bits: number; audioFormat: number } | undefined;
  let offset = 12;
  while (offset + 8 <= view.byteLength) {
    const tag = readTag(view, offset);
    const size = view.getUint32(offset + 4, true);
    const body = offset + 8;
    if (tag === 'fmt ') {
      if (size < 16 || body + 16 > view.byteLength) throw new Error('WAV fmt chunk is truncated');
      format = {
        audioFormat: view.getUint16(body, true),
        channels: view.getUint16(body + 2, true),
        sampleRate: view.getUint32(body + 4, true),
        bits: view.getUint16(body + 14, true),
      };
    } else if (tag === 'data') {
      if (!format) throw new Error('WAV data chunk before fmt chunk');
      const isPcm = format.audioFormat === PCM || format.audioFormat === EXTENSIBLE;
      if (!isPcm || format.bits !== 16 || format.channels < 1) {
        throw new Error(
          `unsupported WAV format (format ${format.audioFormat}, ${format.bits}-bit)`,
        );
      }
      const length = Math.min(size, view.byteLength - body);
      return {
        sampleRate: format.sampleRate,
        samples: readPcm16(view, body, length, format.channels),
      };
    }
    offset = body + size + (size % 2);
  }
  throw new Error('WAV has no data chunk');
}

/** Encodes a clip as mono 16-bit PCM WAV. */
export function encodeWav(clip: AudioClip): Uint8Array {
  const dataSize = clip.samples.length * 2;
  const view = new DataView(new ArrayBuffer(44 + dataSize));
  writeTag(view, 0, 'RIFF');
  view.setUint32(4, 36 + dataSize, true);
  writeTag(view, 8, 'WAVE');
  writeTag(view, 12, 'fmt ');
  view.setUint32(16, 16, true);
  view.setUint16(20, PCM, true);
  view.setUint16(22, 1, true);
  view.setUint32(24, clip.sampleRate, true);
  view.setUint32(28, clip.sampleRate * 2, true);
  view.setUint16(32, 2, true);
  view.setUint16(34, 16, true);
  writeTag(view, 36, 'data');
  view.setUint32(40, dataSize, true);
  clip.samples.forEach((sample, i) => {
    const clamped = Math.max(-1, Math.min(1, sample));
    view.setInt16(44 + i * 2, Math.round(clamped * 32767), true);
  });
  return new Uint8Array(view.buffer);
}

function readPcm16(view: DataView, start: number, length: number, channels: number): Float32Array {
  const frames = Math.floor(length / (2 * channels));
  const samples = new Float32Array(frames);
  for (let frame = 0; frame < frames; frame++) {
    let sum = 0;
    for (let ch = 0; ch < channels; ch++) {
      sum += view.getInt16(start + (frame * channels + ch) * 2, true);
    }
    samples[frame] = sum / channels / 32768;
  }
  return samples;
}

function readTag(view: DataView, offset: number): string {
  return String.fromCharCode(...[0, 1, 2, 3].map((i) => view.getUint8(offset + i)));
}

function writeTag(view: DataView, offset: number, tag: string): void {
  for (let i = 0; i < 4; i++) view.setUint8(offset + i, tag.charCodeAt(i));
}
