import { mkdtemp, readFile, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { writeJsonFile } from '@ef/core/node';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import type { Renderer } from '../ports/renderer';
import { renderEpisode } from './renderEpisode';

const script = {
  episodeId: '2026-12-07-test',
  title: 'Test',
  language: 'en',
  sections: [{ kind: 'hook', phrases: [{ id: 'p1', caption: 'Hi', tts: 'Hi' }] }],
  sources: [{ claim: 'c', url: 'https://example.com' }],
};
const timing = {
  sampleRate: 22050,
  durationMs: 1500,
  phrases: [{ id: 'p1', caption: 'Hi', startMs: 150, endMs: 1000 }],
};
const storyboard = {
  episodeId: '2026-12-07-test',
  tag: 'TEST',
  scenes: [
    {
      id: 's1',
      type: 'hook',
      phraseIds: ['p1'],
      title: { text: 'Hello there', highlight: 'there' },
      props: { visual: 'node', kind: 'server', label: 'Server' },
    },
  ],
};

class FakeRenderer implements Renderer {
  calls = 0;
  lastProps: unknown;
  async render({ props, outFile }: Parameters<Renderer['render']>[0]) {
    this.calls += 1;
    this.lastProps = props;
    await writeFile(outFile, 'video');
  }
}

describe('renderEpisode', () => {
  let dir: string;
  let renderer: FakeRenderer;

  beforeEach(async () => {
    dir = await mkdtemp(join(tmpdir(), 'ef-render-'));
    await writeJsonFile(join(dir, 'script.json'), script);
    await writeJsonFile(join(dir, 'timing.json'), timing);
    await writeJsonFile(join(dir, 'storyboard.json'), storyboard);
    await writeFile(join(dir, 'voice.wav'), 'wav');
    renderer = new FakeRenderer();
  });

  afterEach(() => rm(dir, { recursive: true, force: true }));

  it('renders video.mp4 with the episode as props and records a hash', async () => {
    const result = await renderEpisode(dir, { renderer, studioVersion: 'v1' });
    expect(result).toEqual({ skipped: false, outFile: join(dir, 'video.mp4') });
    expect(await readFile(join(dir, 'video.mp4'), 'utf8')).toBe('video');
    expect(renderer.lastProps).toMatchObject({ audio: 'voice.wav', storyboard: { tag: 'TEST' } });
    expect(JSON.parse(await readFile(join(dir, 'render.json'), 'utf8')).hash).toMatch(
      /^[a-f0-9]{64}$/,
    );
  });

  it('skips when nothing changed', async () => {
    await renderEpisode(dir, { renderer, studioVersion: 'v1' });
    expect(await renderEpisode(dir, { renderer, studioVersion: 'v1' })).toMatchObject({
      skipped: true,
    });
    expect(renderer.calls).toBe(1);
  });

  it('renders again when the storyboard or the studio changes', async () => {
    await renderEpisode(dir, { renderer, studioVersion: 'v1' });
    await writeJsonFile(join(dir, 'storyboard.json'), { ...storyboard, tag: 'NEW' });
    expect(await renderEpisode(dir, { renderer, studioVersion: 'v1' })).toMatchObject({
      skipped: false,
    });
    expect(await renderEpisode(dir, { renderer, studioVersion: 'v2' })).toMatchObject({
      skipped: false,
    });
    expect(renderer.calls).toBe(3);
  });

  it('renders again with force', async () => {
    await renderEpisode(dir, { renderer, studioVersion: 'v1' });
    await renderEpisode(dir, { renderer, studioVersion: 'v1', force: true });
    expect(renderer.calls).toBe(2);
  });

  it('rejects a storyboard that does not match the script', async () => {
    await writeJsonFile(join(dir, 'storyboard.json'), {
      ...storyboard,
      scenes: [{ ...storyboard.scenes[0], phraseIds: ['p9'] }],
    });
    await expect(renderEpisode(dir, { renderer, studioVersion: 'v1' })).rejects.toThrow(
      'phrase "p1" is missing from the storyboard',
    );
    expect(renderer.calls).toBe(0);
  });

  it('asks for the voice first when voice.wav is missing', async () => {
    await rm(join(dir, 'voice.wav'));
    await expect(renderEpisode(dir, { renderer, studioVersion: 'v1' })).rejects.toThrow(
      'voice.wav not found — run pnpm voice make first',
    );
  });

  it('asks for a new voice when timing.json no longer matches the script', async () => {
    await writeJsonFile(join(dir, 'script.json'), {
      ...script,
      sections: [{ kind: 'hook', phrases: [{ id: 'p1', caption: 'Hello!', tts: 'Hello!' }] }],
    });
    await expect(renderEpisode(dir, { renderer, studioVersion: 'v1' })).rejects.toThrow(
      'timing.json is out of date with script.json (phrase "p1") — run pnpm voice make',
    );
    expect(renderer.calls).toBe(0);
  });

  it('writes the sound kit first and masters loudness last', async () => {
    const steps: string[] = [];
    const result = await renderEpisode(dir, {
      renderer: {
        render: async ({ outFile }) => {
          steps.push('render');
          await writeFile(outFile, 'raw');
        },
      },
      studioVersion: 'v1',
      prepareSounds: async (d) => {
        steps.push(`sounds:${d === dir}`);
      },
      master: async (input, output) => {
        steps.push('master');
        await writeFile(output, `mastered(${await readFile(input, 'utf8')})`);
      },
    });
    expect(steps).toEqual(['sounds:true', 'render', 'master']);
    expect(await readFile(result.outFile, 'utf8')).toBe('mastered(raw)');
  });
});
