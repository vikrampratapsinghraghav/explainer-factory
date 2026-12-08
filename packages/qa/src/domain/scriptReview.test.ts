import type { Script, SECTION_KINDS, Storyboard } from '@ef/core';
import { describe, expect, it } from 'vitest';
import { reviewScript, type CheckResult } from './scriptReview';

type Kind = (typeof SECTION_KINDS)[number];

const phrase = (id: string, caption: string, highlight = caption.split(' ')[0]) => ({
  id,
  caption,
  tts: caption,
  highlight,
});

/** A script that follows the formula template and passes every check. */
const goodSections = (): { kind: Kind; phrases: ReturnType<typeof phrase>[] }[] => [
  {
    kind: 'hook',
    phrases: [phrase('p1', 'Your phone sends 40 messages a day. Nobody reads them.')],
  },
  {
    kind: 'rule',
    phrases: [
      phrase('p2', 'Most people think the company keeps every chat on file.'),
      phrase('p3', 'Actually, your phone locks each message before it leaves home.'),
    ],
  },
  {
    kind: 'analogy',
    phrases: [phrase('p4', 'Think of the company as a post office for locked boxes.')],
  },
  {
    kind: 'rule',
    phrases: [
      phrase('p5', 'Your phone hands the box to the company right away.'),
      phrase('p6', 'The company passes it on without opening it.'),
      phrase('p7', 'Your friend opens it with a key only they hold.'),
    ],
  },
  { kind: 'effect', phrases: [phrase('p8', "That's why a new phone can't open old chats alone.")] },
  { kind: 'recap', phrases: [phrase('p9', 'Forty a day. Opened by no one in the middle.')] },
  {
    kind: 'teaser',
    phrases: [phrase('p10', 'Send this to a friend who thinks someone reads chats.')],
  },
];

const makeScript = (overrides: Partial<Script> = {}): Script => ({
  episodeId: '2026-12-08-test',
  title: 'Test',
  language: 'en',
  sections: goodSections(),
  sources: [{ claim: 'About 40 messages a day per user', url: 'https://example.com/a' }],
  ...overrides,
});

const check = (checks: CheckResult[], id: string): CheckResult => {
  const found = checks.find((c) => c.id === id);
  if (!found) throw new Error(`no check "${id}"`);
  return found;
};

const withPhrase = (
  sectionIndex: number,
  phraseIndex: number,
  caption: string,
  highlight?: string,
) => {
  const sections = goodSections();
  sections[sectionIndex]!.phrases[phraseIndex] = phrase(
    `x${sectionIndex}${phraseIndex}`,
    caption,
    highlight,
  );
  return makeScript({ sections });
};

describe('reviewScript on a formula-compliant script', () => {
  it('passes with no failures (the short sample only warns about total words)', () => {
    const review = reviewScript(makeScript());
    const notPassing = review.checks.filter((c) => c.status !== 'pass' && c.status !== 'skip');
    expect(notPassing.map((c) => c.id)).toEqual(['total-words']);
    expect(review.pass).toBe(true);
  });
});

describe('length checks', () => {
  it('fails a hook longer than 12 words', () => {
    const review = reviewScript(
      withPhrase(0, 0, 'Your phone sends 40 messages every single day and nobody ever reads them'),
    );
    expect(check(review.checks, 'hook-length').status).toBe('fail');
    expect(review.pass).toBe(false);
  });

  it('fails a caption over 12 words and names the phrase', () => {
    const review = reviewScript(
      withPhrase(4, 0, "That's why a brand new phone can't open your old chats on its own"),
    );
    const result = check(review.checks, 'caption-length');
    expect(result.status).toBe('fail');
    expect(result.details.join()).toContain('x40');
  });

  it('fails a tts phrase over 15 words', () => {
    const sections = goodSections();
    sections[4]!.phrases[0]!.tts =
      "That's why, when you buy a brand new phone, it cannot open your old chats on its own";
    expect(check(reviewScript(makeScript({ sections })).checks, 'phrase-length').status).toBe(
      'fail',
    );
  });

  it('passes a total of 110-170 spoken words', () => {
    const sections = goodSections();
    for (const p of sections.flatMap((s) => s.phrases))
      p.tts = `${p.caption} Yes, really, right now.`;
    expect(check(reviewScript(makeScript({ sections })).checks, 'total-words').status).toBe('pass');
  });

  it('warns when the total is outside 110-170 words', () => {
    const short = makeScript({ sections: goodSections().slice(0, 3) });
    expect(check(reviewScript(short).checks, 'total-words').status).toBe('warn');
  });
});

describe('section order', () => {
  it('fails when the myth and fact are missing before the analogy', () => {
    const sections = goodSections();
    sections.splice(1, 1);
    const result = check(reviewScript(makeScript({ sections })).checks, 'section-order');
    expect(result.status).toBe('fail');
    expect(result.message).toContain('hook → analogy');
  });

  it('warns (not fails) without an analogy, as long as myth, fact and mechanism are there', () => {
    const sections = goodSections();
    const [hook, myth, , mechanism, ...rest] = sections;
    const merged = { kind: 'rule' as const, phrases: [...myth!.phrases, ...mechanism!.phrases] };
    const review = reviewScript(makeScript({ sections: [hook!, merged, ...rest] }));
    expect(check(review.checks, 'section-order').status).toBe('warn');
  });

  it('warns when the myth is not said out loud', () => {
    const review = reviewScript(withPhrase(1, 0, 'The company keeps every chat on file.'));
    expect(check(review.checks, 'myth-stated').status).toBe('warn');
  });
});

describe('numbers and sources', () => {
  it('fails when the script has no number at all', () => {
    const sections = goodSections();
    sections[0]!.phrases[0] = phrase('p1', 'Your phone sends messages all day. Nobody reads them.');
    const review = reviewScript(makeScript({ sections }));
    expect(check(review.checks, 'headline-number').status).toBe('fail');
  });

  it('warns when there are more than 3 different numbers', () => {
    const review = reviewScript(withPhrase(4, 0, 'That is 2 phones, 3 chats and 5 keys.'));
    expect(check(review.checks, 'headline-number').status).toBe('warn');
  });

  it('warns when a number on screen is not in any source claim', () => {
    const review = reviewScript(withPhrase(4, 0, "That's why 7 phones can't open old chats."));
    const result = check(review.checks, 'unsourced-numbers');
    expect(result.status).toBe('warn');
    expect(result.details.join()).toContain('7');
  });

  it('fails a phrase without a highlight', () => {
    const sections = goodSections();
    delete (sections[4]!.phrases[0] as { highlight?: string }).highlight;
    expect(check(reviewScript(makeScript({ sections })).checks, 'highlights').status).toBe('fail');
  });
});

describe('language checks', () => {
  it('fails a banned phrase', () => {
    const review = reviewScript(withPhrase(6, 0, 'Follow for more tech made simple.'));
    expect(check(review.checks, 'banned-phrases').status).toBe('fail');
  });

  it('fails a greeting', () => {
    const review = reviewScript(withPhrase(0, 0, 'Hey guys, your phone sends 40 messages a day.'));
    expect(check(review.checks, 'banned-phrases').status).toBe('fail');
  });

  it('warns about machine-sounding lines', () => {
    const review = reviewScript(withPhrase(4, 0, "It's a game-changer for your 40 chats."));
    expect(check(review.checks, 'ai-tells').status).toBe('warn');
  });

  it('fails jargon without its everyday picture in the same phrase', () => {
    const review = reviewScript(withPhrase(3, 0, 'Your phone hands the box to the server.'));
    const result = check(review.checks, 'jargon');
    expect(result.status).toBe('fail');
    expect(result.details.join()).toContain('server');
  });

  it('accepts jargon explained in the phrase where it first appears', () => {
    const review = reviewScript(withPhrase(3, 0, "The server, WhatsApp's computer, gets the box."));
    expect(check(review.checks, 'jargon').status).toBe('pass');
  });

  it('skips English-only checks for other languages', () => {
    const review = reviewScript(makeScript({ language: 'hinglish' }));
    expect(check(review.checks, 'banned-phrases').status).toBe('skip');
    expect(check(review.checks, 'jargon').status).toBe('skip');
  });
});

describe('storyboard checks', () => {
  const storyboard = (nodes: number): Storyboard => ({
    episodeId: '2026-12-08-test',
    tag: 'test',
    scenes: [
      {
        id: 's1',
        type: 'diagram',
        phraseIds: ['p1', 'p2', 'p3', 'p4', 'p5', 'p6', 'p7', 'p8', 'p9', 'p10'],
        title: { text: 'Locked boxes', highlight: 'Locked' },
        props: {
          nodes: Array.from({ length: nodes }, (_, i) => ({
            id: `n${i}`,
            kind: 'phone' as const,
            label: `Phone ${i}`,
            at: 'center' as const,
          })),
          links: [],
          beats: [],
        },
      },
    ],
  });

  it('skips when there is no storyboard', () => {
    expect(check(reviewScript(makeScript()).checks, 'storyboard').status).toBe('skip');
  });

  it('warns when a scene has more than 4 nodes', () => {
    const review = reviewScript(makeScript(), storyboard(5));
    expect(check(review.checks, 'storyboard').status).toBe('warn');
  });

  it('fails when the storyboard misses a phrase', () => {
    const board = storyboard(2);
    board.scenes[0]!.phraseIds = ['p1'];
    expect(check(reviewScript(makeScript(), board).checks, 'storyboard').status).toBe('fail');
  });
});
