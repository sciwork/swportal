import assert from "node:assert/strict";
import test from "node:test";
import {
  compareEventDates,
  countdown,
  nearestTimedEvent,
} from "./countdown.ts";

const event = { date: "2026-12-18", time: "19:00 - 21:00" };
test("sorts same-day timed events chronologically for upcoming display", () => {
  const morning = { date: event.date, time: "09:00 - 10:00" };
  const untimed = { date: event.date };
  assert.deepEqual(
    [event, untimed, morning].sort(compareEventDates).reverse(),
    [morning, event, untimed],
  );
});
test("uses Taipei time through start and end boundaries", () => {
  assert.deepEqual(countdown(event, Date.parse("2026-12-18T10:59:30Z")), {
    state: "upcoming",
    days: 0,
    hours: 0,
    minutes: 0,
    seconds: 30,
  });
  assert.equal(
    countdown(event, Date.parse("2026-12-18T11:00:00Z")).state,
    "happening",
  );
  assert.equal(
    countdown(event, Date.parse("2026-12-18T13:00:00Z")).state,
    "finished",
  );
});

test("handles multi-day events and rounds partial seconds up", () => {
  const multi = { ...event, endDate: "2026-12-20" };
  assert.equal(
    countdown(multi, Date.parse("2026-12-19T12:00:00Z")).state,
    "happening",
  );
  assert.equal(
    countdown(multi, Date.parse("2026-12-20T13:00:00Z")).state,
    "finished",
  );
  assert.equal(
    countdown(event, Date.parse("2026-12-18T10:59:59.500Z")).seconds,
    1,
  );
});

test("selects the earliest active timed event regardless of input order", () => {
  const now = Date.parse("2026-12-18T11:00:00Z");
  const finished = { ...event, time: "17:00 - 18:00" };
  const later = { ...event, time: "20:00 - 22:00" };
  assert.equal(
    nearestTimedEvent([later, { date: event.date }, finished, event], now),
    event,
  );
  assert.equal(
    nearestTimedEvent([finished, { date: event.date }], now),
    undefined,
  );
});
test("does not guess missing or malformed times", () => {
  assert.equal(countdown({ date: event.date }, 0), null);
  assert.equal(countdown({ ...event, time: "25:00 - 27:00" }, 0), null);
  assert.equal(countdown({ ...event, time: "21:00 - 19:00" }, 0), null);
});
