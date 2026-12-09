export type CheckStatus = 'pass' | 'warn' | 'fail' | 'skip';

/** One rule from the script formula, judged on one script. */
export interface CheckResult {
  id: string;
  status: CheckStatus;
  message: string;
  /** The phrases or values that broke the rule. */
  details: string[];
}

export const result = (
  id: string,
  status: CheckStatus,
  message: string,
  details: string[] = [],
): CheckResult => ({ id, status, message, details });

/** Pass when nothing broke the rule, otherwise `status` with the offenders listed. */
export const verdict = (
  id: string,
  offenders: string[],
  status: Exclude<CheckStatus, 'pass' | 'skip'>,
  ok: string,
  broken: string,
): CheckResult =>
  offenders.length === 0 ? result(id, 'pass', ok) : result(id, status, broken, offenders);
