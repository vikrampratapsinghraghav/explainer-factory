import { allPhrases, type Phrase, type Script } from '@ef/core';
import { result, verdict, type CheckResult } from './checkResult';
import { countWords, numbersIn } from './scriptText';

const HOOK_MAX_WORDS = 12;
const CAPTION_MAX_WORDS = 12;
const PHRASE_MAX_WORDS = 15;
const TOTAL_WORDS = { min: 110, max: 170 };
const MAX_DISTINCT_NUMBERS = 3;
const EXPECTED_ORDER =
  'hook → rule (myth) → rule (fact) → analogy → rule (mechanism) → effect → recap/teaser';

export function checkHookLength(script: Script): CheckResult {
  const hook = script.sections.find((s) => s.kind === 'hook');
  const words = countWords(hook?.phrases.map((p) => p.caption).join(' ') ?? '');
  if (!hook) return result('hook-length', 'fail', 'no hook section');
  return words <= HOOK_MAX_WORDS
    ? result('hook-length', 'pass', `hook is ${words} words (max ${HOOK_MAX_WORDS})`)
    : result('hook-length', 'fail', `hook is ${words} words (max ${HOOK_MAX_WORDS})`);
}

export function checkTotalWords(script: Script): CheckResult {
  const words = countWords(
    allPhrases(script)
      .map((p) => p.tts)
      .join(' '),
  );
  const range = `${TOTAL_WORDS.min}–${TOTAL_WORDS.max}`;
  return words >= TOTAL_WORDS.min && words <= TOTAL_WORDS.max
    ? result('total-words', 'pass', `${words} spoken words (target ${range})`)
    : result('total-words', 'warn', `${words} spoken words, outside the ${range} target`);
}

export function checkCaptionLength(script: Script): CheckResult {
  const long = allPhrases(script)
    .filter((p) => countWords(p.caption) > CAPTION_MAX_WORDS)
    .map((p) => `${p.id}: ${countWords(p.caption)} words`);
  return verdict(
    'caption-length',
    long,
    'fail',
    `captions ≤ ${CAPTION_MAX_WORDS} words`,
    `captions over ${CAPTION_MAX_WORDS} words`,
  );
}

export function checkPhraseLength(script: Script): CheckResult {
  const long = allPhrases(script)
    .filter((p) => countWords(p.tts) > PHRASE_MAX_WORDS)
    .map((p) => `${p.id}: ${countWords(p.tts)} words`);
  return verdict(
    'phrase-length',
    long,
    'fail',
    `spoken phrases ≤ ${PHRASE_MAX_WORDS} words`,
    `spoken phrases over ${PHRASE_MAX_WORDS} words`,
  );
}

/** Sections in template order; consecutive sections of one kind count as one run. */
export function checkSectionOrder(script: Script): CheckResult {
  const runs = kindRuns(script);
  const got = runs.map((r) => r.kind).join(' → ');
  const kinds = runs.map((r) => r.kind).join(' ');
  const ending = /^hook rule (analogy rule )?effect (recap teaser|recap|teaser)$/;
  if (!ending.test(kinds)) {
    return result('section-order', 'fail', `expected ${EXPECTED_ORDER}; got ${got}`);
  }
  const firstRule = runs[1]?.phrases ?? 0;
  if (!kinds.includes('analogy')) {
    return firstRule >= 3
      ? result(
          'section-order',
          'warn',
          `no analogy section (fine only for the analogy A/B test); got ${got}`,
        )
      : result(
          'section-order',
          'fail',
          `without an analogy, the rule section needs myth, fact and mechanism (≥ 3 phrases); got ${got}`,
        );
  }
  return firstRule >= 2
    ? result('section-order', 'pass', got)
    : result(
        'section-order',
        'fail',
        `the rule before the analogy needs a myth and a fact (≥ 2 phrases); got ${got}`,
      );
}

export function checkHeadlineNumber(script: Script): CheckResult {
  const numbers = numbersIn(
    allPhrases(script)
      .map((p) => p.caption)
      .join(' '),
  );
  if (numbers.length === 0) {
    return result(
      'headline-number',
      'fail',
      'no number in the captions; the formula needs one headline number',
    );
  }
  if (numbers.length > MAX_DISTINCT_NUMBERS) {
    return result(
      'headline-number',
      'warn',
      `${numbers.length} different numbers; keep one headline and at most two others`,
      numbers,
    );
  }
  const opening = openingPhrases(script)
    .map((p) => p.caption)
    .join(' ');
  return numbersIn(opening).length > 0
    ? result(
        'headline-number',
        'pass',
        `headline number ${numbersIn(opening).join(', ')} in the hook or fact`,
      )
    : result(
        'headline-number',
        'warn',
        'the number is not in the hook or the fact (B1/B3)',
        numbers,
      );
}

export function checkUnsourcedNumbers(script: Script): CheckResult {
  const claims = script.sources.map((s) => s.claim).join(' ');
  const sourced = new Set(numbersIn(claims));
  const unsourced = numbersIn(
    allPhrases(script)
      .map((p) => p.caption)
      .join(' '),
  ).filter((n) => !sourced.has(n));
  return verdict(
    'unsourced-numbers',
    unsourced,
    'warn',
    'every number appears in a source claim',
    'numbers not found in any source claim',
  );
}

export function checkHighlights(script: Script): CheckResult {
  const missing = allPhrases(script)
    .filter((p) => !p.highlight)
    .map((p) => p.id);
  return verdict(
    'highlights',
    missing,
    'fail',
    'every phrase has a highlight',
    'phrases without a highlight',
  );
}

export function checkSources(script: Script): CheckResult {
  const insecure = script.sources.filter((s) => !s.url.startsWith('https://')).map((s) => s.url);
  return verdict(
    'sources',
    insecure,
    'warn',
    `${script.sources.length} sources`,
    'sources not on https',
  );
}

function kindRuns(script: Script): { kind: string; phrases: number }[] {
  const runs: { kind: string; phrases: number }[] = [];
  for (const section of script.sections) {
    const last = runs.at(-1);
    if (last?.kind === section.kind) last.phrases += section.phrases.length;
    else runs.push({ kind: section.kind, phrases: section.phrases.length });
  }
  return runs;
}

/** The hook plus the first two rule phrases (myth and fact), where the headline number belongs. */
function openingPhrases(script: Script): Phrase[] {
  const phrasesOf = (kind: string) =>
    script.sections.filter((s) => s.kind === kind).flatMap((s) => s.phrases);
  return [...phrasesOf('hook'), ...phrasesOf('rule').slice(0, 2)];
}
