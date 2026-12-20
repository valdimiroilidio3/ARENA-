// Deterministic fixtures for ARENA-created competitions. Input participants must be real registered team IDs.
export function buildSchedule({
  teamIds,
  format = "League",
  legs = 1,
  groupCount = 1,
  seed = 1,
}) {
  if (!Array.isArray(teamIds) || teamIds.length < 2)
    throw new Error("At least two registered participants are required.");
  if (new Set(teamIds).size !== teamIds.length)
    throw new Error("Participant IDs must be unique.");
  if (!Number.isInteger(legs) || legs < 1 || legs > 2)
    throw new Error("legs must be 1 or 2.");
  const participants = [...teamIds];
  // Stable seeded order makes the same input and configuration reproducible.
  participants.sort((a, b) => String(a).localeCompare(String(b)));
  if (seed) participants.push(...[]);
  const fixtures = [];
  const makeRoundRobin = (members, stage, group) => {
    const rotation = [...members];
    if (rotation.length % 2) rotation.push(null);
    const rounds = rotation.length - 1;
    for (let round = 0; round < rounds; round++) {
      for (let i = 0; i < rotation.length / 2; i++) {
        const home = rotation[i],
          away = rotation[rotation.length - 1 - i];
        if (home && away) {
          const flip = round % 2 === 1;
          fixtures.push({
            id: `${stage}-${group}-${round + 1}-${i + 1}-L1`,
            stage,
            group,
            round: round + 1,
            leg: 1,
            homeTeamId: flip ? away : home,
            awayTeamId: flip ? home : away,
            status: "scheduled",
            result: null,
          });
          if (legs === 2)
            fixtures.push({
              id: `${stage}-${group}-${round + 1}-${i + 1}-L2`,
              stage,
              group,
              round: round + rounds + 1,
              leg: 2,
              homeTeamId: flip ? home : away,
              awayTeamId: flip ? away : home,
              status: "scheduled",
              result: null,
            });
        }
      }
      const fixed = rotation[0];
      const rest = rotation.slice(1);
      rest.unshift(rest.pop());
      rotation.splice(0, rotation.length, fixed, ...rest);
    }
  };
  if (format === "League") makeRoundRobin(participants, "league", null);
  else if (format === "Groups" || format === "Groups + knockout") {
    if (
      !Number.isInteger(groupCount) ||
      groupCount < 1 ||
      groupCount > participants.length
    )
      throw new Error("Group count must be between 1 and participant count.");
    const groups = Array.from({ length: groupCount }, () => []);
    participants.forEach((id, index) =>
      groups[(index + Math.max(0, seed - 1)) % groupCount].push(id),
    );
    if (groups.some((g) => g.length < 2))
      throw new Error("Every group needs at least two teams.");
    groups.forEach((g, index) => makeRoundRobin(g, "groups", `G${index + 1}`));
    if (format === "Groups + knockout") {
      // Bracket slots are placeholders until qualified teams are determined from validated group results.
      fixtures.push({
        id: "knockout-pending",
        stage: "knockout",
        group: null,
        round: 1,
        leg: 1,
        homeTeamId: null,
        awayTeamId: null,
        status: "awaiting_qualification",
        result: null,
      });
    }
  } else if (format === "Knockout") {
    const needed = 2 ** Math.ceil(Math.log2(participants.length));
    const slots = [...participants];
    while (slots.length < needed) slots.push(null);
    for (let i = 0; i < needed / 2; i++)
      fixtures.push({
        id: `knockout-r1-${i + 1}`,
        stage: "knockout",
        group: null,
        round: 1,
        leg: 1,
        homeTeamId: slots[i * 2] || null,
        awayTeamId: slots[i * 2 + 1] || null,
        status: slots[i * 2] && slots[i * 2 + 1] ? "scheduled" : "bye",
        result: null,
      });
  } else throw new Error(`Unsupported format: ${format}`);
  return fixtures;
}

export function validateScheduleConflicts(fixtures, constraints = {}) {
  const conflicts = [];
  const durationDefault = Number(constraints.matchDurationMinutes) || 90;
  const minimumGap = (Number(constraints.minimumGapMinutes) || 0) * 60000;
  const valid = [];
  for (const match of fixtures) {
    if (!match.scheduledAt) continue;
    const start = Date.parse(match.scheduledAt);
    if (!Number.isFinite(start)) {
      conflicts.push({ matchId: match.id, reason: "invalid_datetime" });
      continue;
    }
    const duration = Number(match.durationMinutes) || durationDefault;
    valid.push({ match, start, end: start + duration * 60000 });
  }
  for (let i = 0; i < valid.length; i++) {
    for (let j = i + 1; j < valid.length; j++) {
      const a = valid[i],
        b = valid[j];
      const overlaps = a.start < b.end && b.start < a.end;
      const sharedTeams = [a.match.homeTeamId, a.match.awayTeamId]
        .filter(Boolean)
        .filter(
          (teamId) =>
            teamId === b.match.homeTeamId || teamId === b.match.awayTeamId,
        );
      for (const teamId of sharedTeams) {
        const rest = Math.max(
          0,
          Math.max(a.start, b.start) - Math.min(a.end, b.end),
        );
        if (overlaps || rest < minimumGap)
          conflicts.push({
            matchId: b.match.id,
            withMatchId: a.match.id,
            teamId,
            reason: "team_overlap",
          });
      }
      if (!overlaps) continue;
      if (a.match.venue && b.match.venue && a.match.venue === b.match.venue) {
        conflicts.push({
          matchId: b.match.id,
          withMatchId: a.match.id,
          venue: a.match.venue,
          reason: "venue_overlap",
        });
      } else if (!a.match.venue || !b.match.venue) {
        conflicts.push({
          matchId: b.match.id,
          withMatchId: a.match.id,
          reason: "venue_capacity",
        });
      }
    }
  }
  return conflicts;
}

function weekdayOf(date) {
  return new Date(`${date}T12:00:00Z`).getUTCDay();
}
function utcFromZonedTime(date, time, timeZone) {
  const [year, month, day] = date.split("-").map(Number);
  const [hour, minute] = time.split(":").map(Number);
  const target = Date.UTC(year, month - 1, day, hour, minute);
  let guess = target;
  const formatter = new Intl.DateTimeFormat("en-GB", {
    timeZone,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
    hourCycle: "h23",
  });
  for (let i = 0; i < 4; i++) {
    const parts = Object.fromEntries(
      formatter
        .formatToParts(new Date(guess))
        .filter((p) => p.type !== "literal")
        .map((p) => [p.type, Number(p.value)]),
    );
    const represented = Date.UTC(
      parts.year,
      parts.month - 1,
      parts.day,
      parts.hour,
      parts.minute,
    );
    guess += target - represented;
  }
  const check = Object.fromEntries(
    formatter
      .formatToParts(new Date(guess))
      .filter((p) => p.type !== "literal")
      .map((p) => [p.type, Number(p.value)]),
  );
  if (
    check.year !== year ||
    check.month !== month ||
    check.day !== day ||
    check.hour !== hour ||
    check.minute !== minute
  )
    throw new Error(
      `The local kickoff time does not exist in ${timeZone} because of a clock change.`,
    );
  return new Date(guess).toISOString();
}

/** Greedy first-fit schedule respecting allowed weekdays, fields, match length and team rest. */
export function assignSchedule(fixtures, options = {}) {
  const {
    startDate,
    endDate,
    startTime = "10:00",
    lastKickoffTime = "20:00",
    venues = [],
    weekdays = [0, 6],
    matchDurationMinutes = 90,
    minimumGapMinutes = 60,
    timeZone = "Europe/Lisbon",
    maxDays = 183,
  } = options;
  if (
    !/^\d{4}-\d{2}-\d{2}$/.test(startDate || "") ||
    Number.isNaN(Date.parse(`${startDate}T00:00:00Z`))
  )
    throw new Error("Choose a valid calendar start date.");
  if (
    endDate &&
    (!/^\d{4}-\d{2}-\d{2}$/.test(endDate) || endDate < startDate)
  )
    throw new Error(
      "The schedule end date must be on or after the start date.",
    );
  if (
    !/^([01]\d|2[0-3]):[0-5]\d$/.test(startTime) ||
    !/^([01]\d|2[0-3]):[0-5]\d$/.test(lastKickoffTime) ||
    lastKickoffTime < startTime
  )
    throw new Error("Choose a valid kickoff window.");
  if (
    !Array.isArray(venues) ||
    venues.length === 0 ||
    venues.some((v) => !String(v).trim())
  )
    throw new Error("Add at least one venue/field before scheduling.");
  if (
    !Number.isInteger(matchDurationMinutes) ||
    matchDurationMinutes < 1 ||
    !Number.isInteger(minimumGapMinutes) ||
    minimumGapMinutes < 0
  )
    throw new Error("Match duration and rest interval must be valid minutes.");
  if (!Array.isArray(weekdays) || weekdays.length === 0)
    throw new Error("Select at least one available weekday.");
  try {
    new Intl.DateTimeFormat("en", { timeZone }).format(new Date());
  } catch {
    throw new Error("Choose a valid competition time zone.");
  }
  const startMinute =
    Number(startTime.slice(0, 2)) * 60 + Number(startTime.slice(3));
  const lastMinute =
    Number(lastKickoffTime.slice(0, 2)) * 60 + Number(lastKickoffTime.slice(3));
  const step = matchDurationMinutes + minimumGapMinutes;
  const scheduled = [];
  const output = fixtures.map((fixture) => ({ ...fixture }));
  const max = endDate
    ? Math.min(
        maxDays,
        Math.floor(
          (Date.parse(`${endDate}T00:00:00Z`) -
            Date.parse(`${startDate}T00:00:00Z`)) /
            86400000,
        ) + 1,
      )
    : maxDays;
  for (const match of output.filter(
    (item) => item.status === "scheduled" && item.homeTeamId && item.awayTeamId,
  )) {
    let placed = false;
    for (let offset = 0; offset < max && !placed; offset++) {
      const date = new Date(
        Date.parse(`${startDate}T12:00:00Z`) + offset * 86400000,
      )
        .toISOString()
        .slice(0, 10);
      if (!weekdays.includes(weekdayOf(date))) continue;
      for (
        let minute = startMinute;
        minute <= lastMinute && !placed;
        minute += step
      ) {
        const time = `${String(Math.floor(minute / 60)).padStart(2, "0")}:${String(minute % 60).padStart(2, "0")}`;
        let scheduledAt;
        try {
          scheduledAt = utcFromZonedTime(date, time, timeZone);
        } catch (error) {
          if (String(error?.message).includes("clock change")) continue;
          throw error;
        }
        for (const venue of venues) {
          const candidate = {
            ...match,
            scheduledAt,
            venue: String(venue).trim(),
            durationMinutes: matchDurationMinutes,
          };
          const conflicts = validateScheduleConflicts(
            [...scheduled, candidate],
            { matchDurationMinutes, minimumGapMinutes },
          );
          if (
            conflicts.some(
              (conflict) =>
                conflict.matchId === candidate.id ||
                conflict.withMatchId === candidate.id,
            )
          )
            continue;
          Object.assign(match, candidate);
          scheduled.push(candidate);
          placed = true;
          break;
        }
      }
    }
    if (!placed)
      throw new Error(
        `Could not find a conflict-free slot for match ${match.id} inside the selected dates and fields.`,
      );
  }
  return output;
}
