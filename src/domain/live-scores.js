const isChampionsCompetition = (fixture) =>
  /(?:uefa\s+)?champions\s+league|liga\s+dos\s+campeões|liga\s+dos\s+campeoes/i.test(
    String(fixture?.league?.name || fixture?.league?.short_name || ""),
  );

/** Keep Champions League fixtures after other leagues while preserving priority within each group. */
export function orderFixturesForDisplay(fixtures, priority = () => false) {
  return [...fixtures].sort((a, b) => {
    const championsDifference =
      Number(isChampionsCompetition(a)) - Number(isChampionsCompetition(b));
    if (championsDifference) return championsDifference;
    return Number(Boolean(priority(b))) - Number(Boolean(priority(a)));
  });
}
