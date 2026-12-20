import { test } from "node:test";
import assert from "node:assert/strict";

test('automatic assignment respects weekend availability, venues, and team rest', async () => {
  const { assignSchedule, validateScheduleConflicts } = await import('./schedule.js');
  const rows = [
    { id: 'a', status: 'scheduled', homeTeamId: '1', awayTeamId: '2' },
    { id: 'b', status: 'scheduled', homeTeamId: '1', awayTeamId: '3' },
  ];
  const result = assignSchedule(rows, { startDate: '2027-01-01', endDate: '2027-01-10', venues: ['North', 'South'], weekdays: [6, 0], timeZone: 'Europe/Lisbon', startTime: '10:00', lastKickoffTime: '18:00', matchDurationMinutes: 90, minimumGapMinutes: 60 });
  assert.ok(result.every(match => match.scheduledAt && match.venue));
  assert.equal(validateScheduleConflicts(result, { matchDurationMinutes: 90, minimumGapMinutes: 60 }).length, 0);
});

test('schedule validation rejects invalid windows and reports overlapping same venue', async () => {
  const { assignSchedule, validateScheduleConflicts } = await import('./schedule.js');
  assert.throws(() => assignSchedule([], { startDate: 'bad', venues: ['A'] }), /valid calendar start date/);
  const rows = [{ id: 'a', scheduledAt: '2027-01-02T10:00:00Z', venue: 'A' }, { id: 'b', scheduledAt: '2027-01-02T10:30:00Z', venue: 'A' }];
  assert.ok(validateScheduleConflicts(rows).some(item => item.reason === 'venue_overlap'));
});
