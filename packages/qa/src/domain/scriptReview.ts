import type { Script, Storyboard } from '@ef/core';
import { result, type CheckResult, type CheckStatus } from './checkResult';
import {
  checkAiTells,
  checkAndThen,
  checkBannedPhrases,
  checkJargon,
  checkMythStated,
  checkWeakOpener,
} from './languageChecks';
import { checkStoryboard } from './storyboardChecks';
import {
  checkCaptionLength,
  checkHeadlineNumber,
  checkHighlights,
  checkHookLength,
  checkPhraseLength,
  checkSectionOrder,
  checkSources,
  checkTotalWords,
  checkUnsourcedNumbers,
} from './structureChecks';

export type { CheckResult } from './checkResult';

export interface ScriptReview {
  episodeId: string;
  /** False when any check failed; warnings still pass. */
  pass: boolean;
  counts: Record<CheckStatus, number>;
  checks: CheckResult[];
}

const ANY_LANGUAGE = [
  checkHookLength,
  checkTotalWords,
  checkCaptionLength,
  checkPhraseLength,
  checkSectionOrder,
  checkHeadlineNumber,
  checkUnsourcedNumbers,
  checkHighlights,
  checkSources,
];

const ENGLISH_ONLY = {
  'banned-phrases': checkBannedPhrases,
  'weak-opener': checkWeakOpener,
  'ai-tells': checkAiTells,
  jargon: checkJargon,
  'myth-stated': checkMythStated,
  'and-then': checkAndThen,
};

/** Judges a script (and its storyboard, when there is one) against docs/ideas/script-formula.md. */
export function reviewScript(script: Script, storyboard?: Storyboard): ScriptReview {
  const english = Object.entries(ENGLISH_ONLY).map(([id, check]) =>
    script.language === 'en'
      ? check(script)
      : result(id, 'skip', `English-only check (script is ${script.language})`),
  );
  const checks = [
    ...ANY_LANGUAGE.map((check) => check(script)),
    ...english,
    checkStoryboard(script, storyboard),
  ];
  const counts: Record<CheckStatus, number> = { pass: 0, warn: 0, fail: 0, skip: 0 };
  for (const check of checks) counts[check.status] += 1;
  return { episodeId: script.episodeId, pass: counts.fail === 0, counts, checks };
}
