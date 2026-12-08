import { describe, expect, it } from 'vitest';
import { allPhrases, ScriptSchema } from './script';

const validScript = {
  episodeId: '2026-12-07-bijli-ka-meter',
  title: 'Bijli ka meter',
  language: 'hinglish',
  sections: [
    { kind: 'hook', phrases: [{ id: 'p1', caption: 'Kyun?', tts: 'क्यों?' }] },
    { kind: 'rule', phrases: [{ id: 'p2', caption: 'Ek unit', tts: 'एक यूनिट' }] },
  ],
  sources: [{ claim: '1 unit = 1 kWh', url: 'https://en.wikipedia.org/wiki/Kilowatt-hour' }],
};

describe('ScriptSchema', () => {
  it('accepts a valid script and lists phrases in speaking order', () => {
    const script = ScriptSchema.parse(validScript);
    expect(allPhrases(script).map((p) => p.id)).toEqual(['p1', 'p2']);
  });

  it('rejects duplicate phrase ids', () => {
    const dup = structuredClone(validScript);
    dup.sections[1]!.phrases[0]!.id = 'p1';
    expect(ScriptSchema.safeParse(dup).success).toBe(false);
  });

  it('requires at least one source', () => {
    expect(ScriptSchema.safeParse({ ...validScript, sources: [] }).success).toBe(false);
  });

  it('rejects a bad episode id', () => {
    expect(ScriptSchema.safeParse({ ...validScript, episodeId: 'bijli' }).success).toBe(false);
  });
});

describe('Phrase highlight', () => {
  it('must be part of the caption', () => {
    const bad = structuredClone(validScript) as Record<string, unknown> & typeof validScript;
    (bad.sections[0]!.phrases[0] as Record<string, unknown>).highlight = 'nope';
    expect(ScriptSchema.safeParse(bad).success).toBe(false);
    (bad.sections[0]!.phrases[0] as Record<string, unknown>).highlight = 'Kyun';
    expect(ScriptSchema.safeParse(bad).success).toBe(true);
  });

  it('allows a recap section', () => {
    const withRecap = structuredClone(validScript);
    withRecap.sections[1]!.kind = 'recap';
    expect(ScriptSchema.safeParse(withRecap).success).toBe(true);
  });

  it('accepts Uzbek scripts', () => {
    expect(ScriptSchema.safeParse({ ...validScript, language: 'uz' }).success).toBe(true);
  });
});
