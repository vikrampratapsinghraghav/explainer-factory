import { mkdtemp, readdir, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { readWavFile, writeWavFile } from '@ef/audio';
import { makeClip } from '@ef/audio/testing';
import { MouthSchema, TimingSchema } from '@ef/core';
import { readJsonFile, writeJsonFile } from '@ef/core/node';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import type { TtsProvider, TtsRequest } from '../ports/ttsProvider';
import { makeVoice, type MakeVoiceDeps } from './makeVoice';

/** Writes a tone whose length depends on the text, with silence around it like a real engine. */
class FakeProvider implements TtsProvider {
  readonly id = 'fake';
  readonly voiceId = 'fake-voice';
  readonly calls: TtsRequest[][] = [];

  async synthesize(requests: TtsRequest[], outDir: string): Promise<void> {
    this.calls.push(requests);
    for (const { key, text } of requests) {
      const clip = makeClip([
        { silenceMs: 120 },
        { toneMs: 100 * text.length },
        { silenceMs: 200 },
      ]);
      await writeWavFile(join(outDir, `${key}.wav`), clip);
    }
  }
}

const script = {
  episodeId: '2026-12-07-test-episode',
  title: 'Test',
  language: 'hinglish',
  sections: [
    {
      kind: 'hook',
      phrases: [
        { id: 'p1', caption: 'Ek', tts: 'एक' },
        { id: 'p2', caption: 'Kilowatt', tts: 'किलोवाट' },
      ],
    },
  ],
  sources: [{ claim: 'c', url: 'https://example.com' }],
};

describe('makeVoice', () => {
  let dir: string;
  let scriptPath: string;
  let provider: FakeProvider;
  let deps: MakeVoiceDeps;

  beforeEach(async () => {
    dir = await mkdtemp(join(tmpdir(), 'ef-voice-'));
    scriptPath = join(dir, 'script.json');
    await writeJsonFile(scriptPath, script);
    provider = new FakeProvider();
    deps = {
      provider,
      dictionary: {
        language: 'hi',
        entries: [{ word: 'किलोवाट', say: 'किलो वाट', approved: true }],
      },
      settings: { gapMs: 400, sectionGapMs: 700, leadMs: 150, tailMs: 400, fps: 30 },
    };
  });

  afterEach(() => rm(dir, { recursive: true, force: true }));

  it('writes voice.wav, timing.json and mouth.json with trimmed, gapped phrases', async () => {
    const result = await makeVoice(scriptPath, deps);
    expect(result).toMatchObject({ phrases: 2, synthesized: 2, reused: 0 });

    const timing = await readJsonFile(join(dir, 'timing.json'), TimingSchema);
    const [first, second] = timing.phrases;
    expect(first!.startMs).toBe(150);
    // 'एक' is 2 UTF-16 chars → 200 ms tone; the fake's 120/200 ms silence must be trimmed off.
    expect(Math.abs(first!.endMs - first!.startMs - 200)).toBeLessThanOrEqual(20);
    expect(second!.startMs - first!.endMs).toBe(400);

    const voice = await readWavFile(join(dir, 'voice.wav'));
    expect((voice.samples.length / voice.sampleRate) * 1000).toBeCloseTo(timing.durationMs, 0);

    const mouth = await readJsonFile(join(dir, 'mouth.json'), MouthSchema);
    expect(mouth.frames).toHaveLength(Math.ceil((timing.durationMs / 1000) * 30));
  });

  it('sends the dictionary spelling to the engine', async () => {
    await makeVoice(scriptPath, deps);
    expect(provider.calls[0]!.map((r) => r.text)).toEqual(['एक', 'किलो वाट']);
  });

  it('reuses cached clips on re-run and only synthesizes changed phrases', async () => {
    await makeVoice(scriptPath, deps);
    const again = await makeVoice(scriptPath, deps);
    expect(again).toMatchObject({ synthesized: 0, reused: 2 });
    expect(provider.calls).toHaveLength(1);

    const changed = structuredClone(script);
    changed.sections[0]!.phrases[0]!.tts = 'दो';
    await writeJsonFile(scriptPath, changed);
    const third = await makeVoice(scriptPath, deps);
    expect(third).toMatchObject({ synthesized: 1, reused: 1 });
    expect(await readdir(join(dir, 'voice/clips'))).toHaveLength(3);
  });

  it('re-synthesizes a cached clip that is silent', async () => {
    await makeVoice(scriptPath, deps);
    const [clip] = await readdir(join(dir, 'voice/clips'));
    await writeWavFile(join(dir, 'voice/clips', clip!), makeClip([{ silenceMs: 300 }]));
    const again = await makeVoice(scriptPath, deps);
    expect(again).toMatchObject({ synthesized: 1, reused: 1 });
  });

  it('rejects an invalid script with the file name in the error', async () => {
    await writeJsonFile(scriptPath, { ...script, sources: [] });
    await expect(makeVoice(scriptPath, deps)).rejects.toThrow('script.json is invalid');
  });

  it('pauses longer between sections than between lines of one thought', async () => {
    const twoSections = structuredClone(script);
    twoSections.sections.push({
      kind: 'rule',
      phrases: [{ id: 'p3', caption: 'Drei', tts: 'तीन' }],
    });
    await writeJsonFile(scriptPath, twoSections);
    await makeVoice(scriptPath, deps);
    const timing = await readJsonFile(join(dir, 'timing.json'), TimingSchema);
    const [a, b, c] = timing.phrases;
    expect(b!.startMs - a!.endMs).toBeCloseTo(400, 5);
    expect(c!.startMs - b!.endMs).toBeCloseTo(700, 5);
  });
});
