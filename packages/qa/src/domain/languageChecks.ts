import { allPhrases, type Phrase, type Script } from '@ef/core';
import { result, verdict, type CheckResult } from './checkResult';
import { containsPhrase, containsWordStart, normalize } from './scriptText';
import { AI_TELLS, BANNED_PHRASES, JARGON, MYTH_MARKERS, WEAK_OPENERS } from './scriptWordLists';

const AND_THEN_LIMIT = 2;

const textOf = (p: Phrase) => `${p.caption} ${p.tts}`;

/** `phrase id: "listed phrase"` for every listed phrase found in a script phrase. */
function findListed(phrases: Phrase[], list: string[]): string[] {
  return phrases.flatMap((p) =>
    list.filter((item) => containsPhrase(textOf(p), item)).map((item) => `${p.id}: "${item}"`),
  );
}

export function checkBannedPhrases(script: Script): CheckResult {
  const hits = findListed(allPhrases(script), BANNED_PHRASES);
  return verdict(
    'banned-phrases',
    hits,
    'fail',
    'no greetings or channel filler',
    'banned phrases',
  );
}

export function checkWeakOpener(script: Script): CheckResult {
  const first = allPhrases(script)[0];
  const opener = WEAK_OPENERS.find((o) => first && normalize(first.caption).startsWith(o));
  return opener
    ? result(
        'weak-opener',
        'warn',
        `hook opens with "${opener.trim()}"; start on the subject instead`,
      )
    : result('weak-opener', 'pass', 'hook starts on the subject');
}

export function checkAiTells(script: Script): CheckResult {
  const hits = findListed(allPhrases(script), AI_TELLS);
  return verdict(
    'ai-tells',
    hits,
    'warn',
    'no machine-sounding phrases',
    'machine-sounding phrases; say the concrete thing',
  );
}

/** A tech word must come with its everyday picture in the phrase where it first appears. */
export function checkJargon(script: Script): CheckResult {
  const phrases = allPhrases(script);
  const unexplained = Object.entries(JARGON).flatMap(([term, pictures]) => {
    const first = phrases.find((p) => containsPhrase(textOf(p), term));
    if (!first || pictures.some((picture) => containsWordStart(textOf(first), picture))) return [];
    return [`${first.id}: "${term}" without ${pictures.map((x) => `"${x}"`).join(' / ')}`];
  });
  return verdict(
    'jargon',
    unexplained,
    'fail',
    'every tech word comes with its everyday picture',
    'tech words without an everyday picture',
  );
}

export function checkMythStated(script: Script): CheckResult {
  const myth = script.sections.find((s) => s.kind === 'rule')?.phrases[0];
  const stated = myth && MYTH_MARKERS.some((marker) => containsPhrase(textOf(myth), marker));
  return stated
    ? result('myth-stated', 'pass', `wrong guess said out loud in ${myth.id}`)
    : result(
        'myth-stated',
        'warn',
        'the first rule phrase should say the wrong guess out loud ("Most people think…")',
      );
}

export function checkAndThen(script: Script): CheckResult {
  const spoken = allPhrases(script)
    .map((p) => p.tts)
    .join(' ');
  const count = normalize(spoken).match(/\band then\b/g)?.length ?? 0;
  return count < AND_THEN_LIMIT
    ? result('and-then', 'pass', 'beats link by cause, not "and then"')
    : result('and-then', 'warn', `"and then" ×${count}: link beats with "but" or "so"`);
}
