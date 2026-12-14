import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { createRequire } from "node:module";
import test from "node:test";
import React from "react";
import { renderToStaticMarkup } from "react-dom/server";
import ts from "typescript";
import { nearestTimedEvent } from "../utils/countdown.ts";
import { filterEvents } from "../utils/eventFilters.ts";

const require = createRequire(import.meta.url);
const now = Date.parse("2026-01-01T00:00:00Z");

function loadComponent(name, dependencies) {
  const source = readFileSync(new URL(`${name}.tsx`, import.meta.url), "utf8");
  const code = ts.transpileModule(source, {
    compilerOptions: { module: ts.ModuleKind.CommonJS, jsx: ts.JsxEmit.ReactJSX },
  }).outputText;
  const loaded = { exports: {} };
  const resolve = (id) => dependencies[id] ?? require(id);
  new Function("require", "module", "exports", code)(resolve, loaded, loaded.exports);
  return loaded.exports.default;
}

test("home keeps the first three events and selects a countdown only among them", () => {
  const UpcomingEvents = loadComponent("UpcomingEvents", {
    "@/components/EventSection": { default: () => null, __esModule: true },
    "@/components/useEventClock": { useEventClock: () => ({ today: "2026-01-01", now }) },
    "@/utils/countdown": { nearestTimedEvent },
    "@/utils/eventFilters": { filterEvents },
  });
  const events = [
    { href: "/four", date: "2026-01-05", time: "09:00 - 10:00" },
    { href: "/three", date: "2026-01-04" },
    { href: "/two", date: "2026-01-03", time: "09:00 - 10:00" },
    { href: "/one", date: "2026-01-02" },
  ];
  const result = UpcomingEvents({ events, initialDate: "2026-01-01" });
  assert.deepEqual(result.props.events, [events[3], events[2], events[1]]);
  assert.equal(result.props.nearest, events[2]);

  events[2].time = undefined;
  assert.equal(UpcomingEvents({ events, initialDate: "2026-01-01" }).props.nearest, undefined);
});

test("event titles use a darker green hover for upcoming and red for past", () => {
  const EventRow = loadComponent("EventRow", {
    "next/link": { default: ({ children, ...props }) => React.createElement("a", props, children), __esModule: true },
    "@/components/EventCountdown": { default: () => null, __esModule: true },
    "@/utils/date": { DayUtils: { from: (date) => ({ format: () => date }) } },
  });
  const event = { href: "/one", date: "2026-01-02", title: "Example", type: "meetup" };
  const upcoming = renderToStaticMarkup(React.createElement(EventRow, { event }));
  const past = renderToStaticMarkup(React.createElement(EventRow, { event, past: true }));
  assert.match(upcoming, /<h3 class="[^"]*text-green-700[^"]*">Example<\/h3>/);
  assert.match(upcoming, /group-hover:text-green-900/);
  assert.doesNotMatch(past, /<h3 class="[^"]*text-green-700/);
  assert.match(past, /group-hover:text-red-700/);
});

test("countdown reserves space in server-rendered markup", () => {
  const EventCountdown = loadComponent("EventCountdown", {
    "@/utils/countdown": { countdown: () => null },
  });
  const html = renderToStaticMarkup(React.createElement(EventCountdown, {
    event: { date: "2026-01-02", time: "09:00 - 10:00" },
  }));
  assert.match(html, /aria-hidden="true"/);
  assert.match(html, /min-h-4/);
});
