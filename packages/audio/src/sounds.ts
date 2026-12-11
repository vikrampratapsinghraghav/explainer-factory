import type { AudioClip } from './clip';

/** The sound effects every video can use. Generated, so they are free, licence-clean and deterministic. */
export const SFX_NAMES = [
  'whoosh',
  'pop',
  'ding',
  'buzz',
  'click',
  'tick',
  'riser',
  'impact',
  'swipe',
  'glitch',
  'softTick',
] as const;
export type SfxName = (typeof SFX_NAMES)[number];

/** Where the sound kit lives inside a render's public folder. */
export const SOUND_KIT_FILES = {
  sfx: (name: SfxName) => `sfx/${name}.wav`,
  music: 'music/bed.wav',
  /** Circuit 2.0's pulse bed. */
  music2: 'music/bed2.wav',
} as const;

const SFX_PEAK = 0.8;
const MUSIC_PEAK = 0.6;
const TAU = Math.PI * 2;

/** Small seeded random generator, so noise-based sounds are identical on every render. */
function noise(seed: number): () => number {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return (((t ^ (t >>> 14)) >>> 0) / 4294967296) * 2 - 1;
  };
}

function render(
  seconds: number,
  sampleRate: number,
  sample: (t: number, i: number) => number,
): Float32Array {
  const out = new Float32Array(Math.round(seconds * sampleRate));
  for (let i = 0; i < out.length; i++) out[i] = sample(i / sampleRate, i);
  return out;
}

function normalize(samples: Float32Array, target: number): Float32Array {
  const peak = samples.reduce((m, v) => Math.max(m, Math.abs(v)), 0);
  if (peak === 0) return samples;
  return samples.map((v) => (v / peak) * target);
}

/** Short fade at both ends, so a sound never starts or stops with a click. */
function edgeFade(samples: Float32Array, sampleRate: number, ms = 4): Float32Array {
  const n = Math.min(Math.round((ms / 1000) * sampleRate), Math.floor(samples.length / 2));
  for (let i = 0; i < n; i++) {
    const g = i / n;
    samples[i] = (samples[i] ?? 0) * g;
    samples[samples.length - 1 - i] = (samples[samples.length - 1 - i] ?? 0) * g;
  }
  return samples;
}

const RECIPES: Record<SfxName, (sampleRate: number) => Float32Array> = {
  /** Airy sweep for scene changes: noise through a filter that opens then closes. */
  whoosh: (sr) => {
    const rand = noise(7);
    let low = 0;
    return render(0.45, sr, (t) => {
      const x = t / 0.45;
      const open = 0.02 + 0.35 * Math.sin(Math.PI * x);
      low += open * (rand() - low);
      return low * Math.sin(Math.PI * x) ** 2;
    });
  },
  /** Bubble appearing: a quick pitch drop. */
  pop: (sr) => {
    let phase = 0;
    return render(0.12, sr, (t) => {
      phase += (TAU * (300 + 600 * Math.exp(-t * 40))) / sr;
      return Math.sin(phase) * Math.exp(-t * 30);
    });
  },
  /** Tick arriving: a bell with one overtone. */
  ding: (sr) =>
    render(
      0.6,
      sr,
      (t) => (Math.sin(TAU * 1320 * t) + 0.3 * Math.sin(TAU * 2640 * t)) * Math.exp(-t * 9),
    ),
  /** Phone vibrating: three soft low pulses. */
  buzz: (sr) =>
    render(0.5, sr, (t) => {
      const pulse = Math.max(0, Math.sin(TAU * 3 * t * 2)) ** 0.5;
      return Math.tanh(3 * Math.sin(TAU * 165 * t)) * 0.6 * pulse * Math.exp(-t * 1.5);
    }),
  /** Lock closing: a tiny noisy click with a metallic edge. */
  click: (sr) => {
    const rand = noise(11);
    return render(0.06, sr, (t) => (rand() * 0.7 + Math.sin(TAU * 2200 * t)) * Math.exp(-t * 90));
  },
  /** Checklist tick: a short, soft, high blip. */
  tick: (sr) => render(0.09, sr, (t) => Math.sin(TAU * 1760 * t) * Math.exp(-t * 45)),
  /** Build-up into the reveal: filtered noise opening up over a rising tone, swelling to the end. */
  riser: (sr) => {
    const rand = noise(23);
    let low = 0;
    let phase = 0;
    return render(0.95, sr, (t) => {
      const x = t / 0.95;
      low += (0.02 + 0.4 * x * x) * (rand() - low);
      phase += (TAU * (200 + 1000 * x * x)) / sr;
      return (low * 0.8 + Math.sin(phase) * 0.35) * x ** 2;
    });
  },
  /** Key word landing: a low thump with a short noisy crack on top. */
  impact: (sr) => {
    const rand = noise(31);
    let phase = 0;
    return render(0.5, sr, (t) => {
      phase += (TAU * (55 + 90 * Math.exp(-t * 30))) / sr;
      return (
        (Math.sin(phase) * Math.exp(-t * 7) + rand() * 0.5 * Math.exp(-t * 60)) *
        Math.min(1, t / 0.006)
      );
    });
  },
  /** Whip-pan: a fast airy sweep with a falling pitch. */
  swipe: (sr) => {
    const rand = noise(41);
    let low = 0;
    let phase = 0;
    return render(0.35, sr, (t) => {
      const x = t / 0.35;
      low += (0.05 + 0.5 * Math.sin(Math.PI * x)) * (rand() - low);
      phase += (TAU * (900 - 600 * x)) / sr;
      return (low + 0.15 * Math.sin(phase)) * Math.sin(Math.PI * x) ** 2;
    });
  },
  /** Error or danger: bursts of square buzz switching on and off like a broken signal. */
  glitch: (sr) => {
    const rand = noise(53);
    let gate = 1;
    let next = 0;
    return render(0.25, sr, (t, i) => {
      if (i >= next) {
        gate = rand() > 0 ? 1 : 0.15;
        next = i + Math.round(sr / 30);
      }
      return Math.sign(Math.sin(TAU * 220 * t)) * 0.6 * gate + rand() * 0.2 * gate;
    });
  },
  /** Caption emphasis: a tiny, bright blip. */
  softTick: (sr) =>
    render(0.06, sr, (t) => Math.sin(TAU * 2400 * t) * Math.exp(-t * 70) * Math.min(1, t / 0.008)),
};

export function synthesizeSfx(name: SfxName, sampleRate: number): AudioClip {
  return {
    sampleRate,
    samples: edgeFade(normalize(RECIPES[name](sampleRate), SFX_PEAK), sampleRate),
  };
}

// Cmaj7 → Am7 → Fmaj7 → G6: warm, unobtrusive, loops cleanly.
const CHORDS = [
  [130.81, 164.81, 196.0, 246.94],
  [110.0, 130.81, 164.81, 196.0],
  [87.31, 130.81, 174.61, 220.0],
  [98.0, 146.83, 196.0, 246.94],
] as const;

/** A soft, loopable pad with a gentle pluck on each beat, to sit under the voice. */
export function synthesizeMusicBed(sampleRate: number, seconds = 16): AudioClip {
  const chordLength = seconds / CHORDS.length;
  const beat = chordLength / 4;
  const samples = render(seconds, sampleRate, (t) => {
    const index = Math.min(CHORDS.length - 1, Math.floor(t / chordLength));
    const chord = CHORDS[index] ?? CHORDS[0];
    const local = t - index * chordLength;
    // Pads overlap at the edges of each chord so there is no gap between them.
    const env = Math.min(1, local / 0.6, (chordLength - local) / 0.6 + 0.35);
    let pad = 0;
    for (const f of chord) pad += Math.sin(TAU * f * t) + 0.5 * Math.sin(TAU * f * 1.003 * t);
    const step = Math.floor(local / beat);
    const pluckT = local - step * beat;
    const note = chord[step % chord.length] ?? chord[0];
    const pluck = Math.sin(TAU * note * 2 * t) * Math.exp(-pluckT * 6);
    return 0.12 * pad * env + 0.25 * pluck;
  });
  return { sampleRate, samples: edgeFade(normalize(samples, MUSIC_PEAK), sampleRate, 15) };
}

// A minor → F → C → G at 100 BPM: a darker, driving loop for Circuit 2.0.
const CHORDS_2 = [
  [110.0, 130.81, 164.81],
  [87.31, 110.0, 130.81],
  [130.81, 164.81, 196.0],
  [98.0, 123.47, 146.83],
] as const;
const BPM_2 = 100;

/** A soft pad with a pulsing eighth-note bass and a light hat: keeps energy up under the voice. */
export function synthesizeMusicBed2(sampleRate: number, seconds = 16): AudioClip {
  const rand = noise(97);
  const chordLength = seconds / CHORDS_2.length;
  const eighth = 60 / BPM_2 / 2;
  const samples = render(seconds, sampleRate, (t) => {
    const index = Math.min(CHORDS_2.length - 1, Math.floor(t / chordLength));
    const chord = CHORDS_2[index] ?? CHORDS_2[0];
    const local = t - index * chordLength;
    const env = Math.min(1, local / 0.5, (chordLength - local) / 0.5 + 0.35);
    let pad = 0;
    for (const f of chord) pad += Math.sin(TAU * f * t) + 0.4 * Math.sin(TAU * f * 2.002 * t);
    const stepT = t % eighth;
    const attack = Math.min(1, stepT / 0.01);
    const bass = Math.sin(TAU * (chord[0] / 2) * t) * Math.exp(-stepT * 9) * attack;
    const hat = (Math.floor(t / eighth) % 2 === 1 ? rand() : 0) * Math.exp(-stepT * 60) * attack;
    // Fade the pulse in and out at the loop point so the seam is soft.
    const seam = Math.min(1, t / 0.05, (seconds - t) / 0.05);
    return 0.1 * pad * env + (0.45 * bass + 0.08 * hat) * seam;
  });
  return { sampleRate, samples: edgeFade(normalize(samples, MUSIC_PEAK), sampleRate, 15) };
}
