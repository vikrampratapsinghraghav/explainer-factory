import { describe, expect, it } from 'vitest';
import { projectMonth } from './minutesBudget';

describe('projectMonth', () => {
  it('projects 5 episodes a day for 31 days, plus 15 hourly posting runs a day', () => {
    expect(projectMonth(10)).toEqual({ projected: 10 * 5 * 31 + 15 * 31 * 2, limit: 1800, over: true });
  });

  it('stays under the limit for short renders', () => {
    expect(projectMonth(4)).toMatchObject({ projected: 4 * 155 + 930, over: false });
  });
});
