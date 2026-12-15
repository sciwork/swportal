import assert from "node:assert/strict";
import test from "node:test";
import { repeatedEventDetails } from "./eventSummary.ts";

test("only hides values actually repeated in matching sections", () => {
  const result = repeatedEventDetails(
    "## Date\n- **Date:** Saturday, November 7, 2026\n- **Time:** 10:00 - 17:00 (7 hours)\n\n## Venue\nA map follows.",
    "2026-11-07",
    "10:00 - 17:00",
    "Taipei venue",
  );
  assert.deepEqual(result, { date: true, time: true, location: false });
  assert.deepEqual(
    repeatedEventDetails(
      "## Date\nMore details soon.\n## Venue\nMap",
      "2026-11-07",
      "10:00 - 17:00",
      "Taipei venue",
    ),
    { date: false, time: false, location: false },
  );
});
