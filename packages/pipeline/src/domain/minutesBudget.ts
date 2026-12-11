/** Rough minutes per post run (checkout, install, upload), rounded up as GitHub bills. */
const POST_RUN_MINUTES = 2;
/** The post job runs hourly from 9 am to 11 pm IST. */
const POST_RUNS_PER_DAY = 15;

/** Projects a month of Actions minutes from the measured render minutes per episode. */
export function projectMonth(
  minutesPerEpisode: number,
  perDay = 5,
  days = 31,
  limit = 1800,
): { projected: number; limit: number; over: boolean } {
  const renders = perDay * days;
  const projected = Math.ceil(
    minutesPerEpisode * renders + POST_RUN_MINUTES * POST_RUNS_PER_DAY * days,
  );
  return { projected, limit, over: projected > limit };
}
