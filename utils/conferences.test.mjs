import assert from "node:assert/strict";
import test from "node:test";
import { getConferences, parseEdition } from "./conferences.ts";

test("reads date ranges and rejects invalid dates", () => {
  const page = (date) =>
    `<title>sciwork 2025</title><p>${date}</p><p>R&amp;D Building</p>`;
  assert.deepEqual(parseEdition(page("December 13–14, 2025")), {
    date: "2025-12-13",
    endDate: "2025-12-14",
    location: "R&D Building",
  });
  assert.equal(parseEdition(page("February 29th")), undefined);
  assert.equal(parseEdition(page("June 14, 2026")), undefined);
});

test("merges annual and current editions while retaining offline history", async (t) => {
  t.mock.method(console, "warn", () => {});
  t.mock.method(globalThis, "fetch", async (url) => {
    if (url.startsWith("https://seminar")) {
      return new Response("<title>sciwork seminar 2027</title><div>June 12th</div><div>NYCU</div>");
    }
    if (url === "https://conf.sciwork.dev/") {
      return new Response("<title>sciwork conference 2027</title><p>December 4, 2027</p><p>NTU</p>");
    }
    throw new Error("offline");
  });
  const events = await getConferences(2027);
  const links = (date) => events.filter((e) => e.date === date).map((e) => e.href);
  assert.deepEqual(links("2027-06-12"), ["https://seminar2027.sciwork.dev/"]);
  assert.deepEqual(links("2027-12-04"), ["https://conf.sciwork.dev/"]);
  assert.deepEqual(links("2026-12-05"), ["https://conf2026.sciwork.dev/"]);
});
