import assert from "node:assert/strict";
import test from "node:test";
import { displayEventTime } from "./eventTime.ts";

test("formats structured time ranges without changing their timezone", () => {
  for (const [input, expected] of [
    ["09:00 - 17:00", "09:00 – 17:00"],
    ["9:00-17:00 (UTC-05:00)", "9:00 – 17:00 (UTC-05:00)"],
    ["  09:00  -  10:00 Asia/Taipei", "  09:00 – 10:00 Asia/Taipei"],
  ]) assert.equal(displayEventTime(input), expected);
});

test("leaves other time descriptions unchanged", () => {
  for (const input of [
    "09:00 – 17:00",
    "2026-12-18",
    "Doors open 09:00 - 17:00",
    "25:00 - 17:00",
    "09:00 - 17:99",
    "09:00 - 17:00ish",
  ]) assert.equal(displayEventTime(input), input);
});
