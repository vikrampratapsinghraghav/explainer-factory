/** Rough minutes per post run (checkout, install, upload), rounded up as GitHub bills. */
const POST_RUN_MINUTES = 2;

/** Projects a month of Actions minutes from the measured render minutes per episode. */
export function projectMonth(
  minutesPerEpisode: number,
  perDay = 5,
  days = 31,
  limit = 1800,
): { projected: number; limit: number; over: boolean } {
  const runs = perDay * days;
  const projected = Math.ceil(minutesPerEpisode * runs + POST_RUN_MINUTES * runs);
  return { projected, limit, over: projected > limit };
}
