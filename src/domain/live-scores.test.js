import test from "node:test";
import assert from "node:assert/strict";
import { orderFixturesForDisplay } from "./live-scores.js";

test("Champions League fixtures are placed after other leagues", () => {
  const fixtures = [
    { id: "ucl", league: { name: "UEFA Champions League" } },
    { id: "laliga", league: { name: "La Liga" } },
    { id: "ucl-pt", league: { name: "Liga dos Campeões" } },
  ];
  assert.deepEqual(
    orderFixturesForDisplay(fixtures).map((item) => item.id),
    ["laliga", "ucl", "ucl-pt"],
  );
});

test("priority fixtures sort first within their league group without mutating input", () => {
  const fixtures = [
    { id: "other", league: { name: "Premier League" } },
    { id: "priority", league: { name: "Premier League" }, priority: true },
    {
      id: "champions",
      league: { name: "UEFA Champions League" },
      priority: true,
    },
  ];
  const ordered = orderFixturesForDisplay(
    fixtures,
    (fixture) => fixture.priority,
  );
  assert.deepEqual(
    ordered.map((item) => item.id),
    ["priority", "other", "champions"],
  );
  assert.equal(fixtures[0].id, "other");
});
