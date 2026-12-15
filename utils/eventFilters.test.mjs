import assert from "node:assert/strict";
import test from "node:test";
import { filterEvents } from "./eventFilters.ts";
import { read } from "./markdown.ts";

const events = [
  { type: "sprint", date: "2026-07-18" },
  { type: "meetup", date: "2026-06-01" },
  { type: "conference", date: "2025-12-13", endDate: "2025-12-14" },
  { type: "meetup", date: "2025-03-01" },
  { type: "sprint", date: "2024-02-01" },
];

test("unions selections within a filter and intersects different filters", () => {
  const { past, upcoming } = filterEvents(
    events,
    "2026-01-01",
    "?type=sprint&type=meetup&year=2025&year=2026",
  );
  assert.deepEqual(upcoming, [events[1], events[0]]);
  assert.deepEqual(past, [events[3]]);
});

test("both statuses include all matching events and remain independently selected", () => {
  const result = filterEvents(events, "2026-01-01", "?type=meetup&status=past&status=upcoming");
  assert.deepEqual(result.selected.status, ["upcoming", "past"]);
  assert.deepEqual(result.upcoming, [events[1]]);
  assert.deepEqual(result.past, [events[3]]);
});

test("includes the last conference day and preserves single-value links", () => {
  const query = "?type=conference&status=upcoming";
  assert.deepEqual(filterEvents(events, "2025-12-14", query).upcoming, [
    events[2],
  ]);
  assert.deepEqual(filterEvents(events, "2025-12-15", query).upcoming, []);
});

test("real multi-day MDX events remain upcoming through their final day", async () => {
  for (const [path, start, end, nextDay] of [
    ["contents/training/2024/08-nasatops.mdx", "2024-08-20", "2024-08-21", "2024-08-22"],
    ["contents/conference/2023/report.mdx", "2023-12-09", "2023-12-10", "2023-12-11"],
  ]) {
    const article = await read(path);
    assert.equal(article.eventDate, start);
    assert.equal(article.endDate, end);
    const event = { type: "training", date: article.eventDate, endDate: article.endDate };
    assert.deepEqual(filterEvents([event], end, "").upcoming, [event]);
    assert.deepEqual(filterEvents([event], nextDay, "").past, [event]);
  }
});

test("moves timed events to past at their end while retaining untimed events", () => {
  const timed = { type: "meetup", date: "2026-12-18", time: "19:00 - 21:00" };
  const untimed = { type: "sprint", date: "2026-12-18" };
  const multi = {
    type: "conference",
    date: "2026-12-17",
    endDate: "2026-12-18",
    time: "09:00 - 18:00",
  };
  const now = Date.parse("2026-12-18T13:00:00Z");
  const result = filterEvents([timed, untimed, multi], "2026-12-18", "", now);
  assert.deepEqual(result.upcoming, [untimed]);
  assert.deepEqual(result.past, [timed, multi]);
  assert.deepEqual(
    filterEvents([timed], "2026-12-18", "?status=upcoming", now).upcoming,
    [],
  );
  assert.deepEqual(
    filterEvents([timed], "2026-12-18", "?status=past", now).past,
    [timed],
  );
  assert.deepEqual(filterEvents([timed], "2026-12-18", "").upcoming, [timed]);
});
