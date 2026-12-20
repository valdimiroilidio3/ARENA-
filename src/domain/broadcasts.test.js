import test from "node:test";
import assert from "node:assert/strict";
import { getBroadcastAvailability } from "./broadcasts.js";

test("broadcast is confirmed only for a station explicitly listed in Portugal", () => {
  const result = getBroadcastAvailability({
    tvstations: {
      data: [
        {
          tvstation: { name: "Sport TV", url: "https://example.com" },
          country: { name: "Portugal", iso2: "PT" },
        },
        {
          tvstation: { name: "ESPN" },
          country: { name: "United States", iso2: "US" },
        },
      ],
    },
  });
  assert.equal(result.status, "confirmed");
  assert.deepEqual(
    result.stations.map((x) => x.name),
    ["Sport TV"],
  );
  assert.equal(result.stations[0].url, "https://example.com/");
});
test("empty provider list means not indicated, not confirmed unavailable", () => {
  assert.equal(
    getBroadcastAvailability({ tvStations: { data: [] } }).status,
    "not_indicated",
  );
  assert.equal(
    getBroadcastAvailability({ tvStations: [] }).status,
    "not_indicated",
  );
});
test("missing, malformed or unnamed broadcast fields remain unavailable", () => {
  assert.equal(getBroadcastAvailability({}).status, "unavailable");
  assert.equal(
    getBroadcastAvailability({ tvStations: { data: [{ tvstation_id: 17 }] } })
      .status,
    "unavailable",
  );
});
test("other-territory channels are not represented as available in Portugal", () => {
  const result = getBroadcastAvailability({
    tvStations: [{ name: "ESPN", country_name: "United States" }],
  });
  assert.equal(result.status, "not_indicated");
  assert.equal(result.stations.length, 0);
});
test("station entries without country do not imply local availability", () => {
  const result = getBroadcastAvailability({
    tvStations: [{ name: "Sports Channel", url: "http://insecure.test" }],
  });
  assert.equal(result.status, "unavailable");
  assert.equal(result.stations[0].url, null);
});
