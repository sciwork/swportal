import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { createRequire } from "node:module";
import test from "node:test";
import React from "react";
import { renderToStaticMarkup } from "react-dom/server";
import ts from "typescript";
import { nearestTimedEvent } from "../utils/countdown.ts";
import { filterEvents } from "../utils/eventFilters.ts";
import { displayEventTime } from "../utils/eventTime.ts";

const require = createRequire(import.meta.url);
const now = Date.parse("2026-01-01T00:00:00Z");

function loadComponent(name, dependencies, exportName = "default") {
  const source = readFileSync(new URL(`${name}.tsx`, import.meta.url), "utf8");
  const code = ts.transpileModule(source, {
    compilerOptions: { module: ts.ModuleKind.CommonJS, jsx: ts.JsxEmit.ReactJSX },
  }).outputText;
  const loaded = { exports: {} };
  const resolve = (id) => dependencies[id] ?? (id === "@/utils/eventTime" ? { displayEventTime } : require(id));
  new Function("require", "module", "exports", code)(resolve, loaded, loaded.exports);
  return loaded.exports[exportName];
}

test("listing and detail display normalized time without changing event data", () => {
  const EventRow = loadComponent("EventRow", {
    "next/link": { default: ({ children, ...props }) => React.createElement("a", props, children), __esModule: true },
    "@/components/EventCountdown": { default: () => null, __esModule: true },
    "@/components/ExternalLink": { default: () => null, __esModule: true },
    "@/utils/date": { DayUtils: { from: (date) => ({ format: () => date }) } },
  });
  const EventHeader = loadComponent("EventNavigation", {
    "next/link": { default: () => null, __esModule: true },
    "@/components/RegistrationButton": { default: () => null, __esModule: true },
    "@/utils/date": { DayUtils: { from: (date) => ({ format: () => date }) } },
  }, "EventHeader");
  const event = { href: "/one", date: "2026-01-02", title: "Example", type: "meetup", time: "09:00-10:00 (UTC-05:00)" };
  const listing = renderToStaticMarkup(React.createElement(EventRow, { event }));
  const detail = renderToStaticMarkup(React.createElement(EventHeader, { events: [event] }));
  assert.match(listing, /09:00 – 10:00 \(UTC-05:00\)/);
  assert.match(detail, /09:00 – 10:00 \(UTC-05:00\)/);
  assert.equal(event.time, "09:00-10:00 (UTC-05:00)");
});

test("event detail registration and date have the same styling for all dates", () => {
  const EventHeader = loadComponent("EventNavigation", {
    "next/link": { default: () => null, __esModule: true },
    "@/components/RegistrationButton": { default: ({ url, text, className }) => React.createElement("a", { href: url, className }, text), __esModule: true },
    "@/utils/date": { DayUtils: { from: (date) => ({ format: () => date }) } },
  }, "EventHeader");
  for (const date of ["2020-01-01", "2099-01-01"]) {
    const html = renderToStaticMarkup(React.createElement(EventHeader, {
      events: [{ date }], registration: "https://example.com",
    }));
    assert.match(html, /class="[^"]*\bevent-date\b[^"]*\btext-neutral-700\b/);
    assert.match(html, />Sign up now<\/a>/);
    assert.doesNotMatch(html, /Ongoing|past event|text-green-700/);
  }
});

test("registration uses semantic green and preserves custom labels", () => {
  const RegistrationButton = loadComponent("RegistrationButton", {});
  const standard = renderToStaticMarkup(React.createElement(RegistrationButton, { url: "https://example.com" }));
  const custom = renderToStaticMarkup(React.createElement(RegistrationButton, { url: "https://example.com", text: "Join GitHub" }));
  assert.match(standard, /bg-green-700 hover:bg-green-800/);
  assert.match(standard, />Register now<\/a>/);
  assert.match(custom, />Join GitHub<\/a>/);
});

test("frontmatter-only events omit the empty body, map and registration", () => {
  const EventDetail = loadComponent("EventDetail", {
    "@/components/Content": { RawContent: () => assert.fail("Empty MDX") },
    "@/components/EventNavigation": {
      BackToEvents: () => null,
      EventHeader: ({ events, registration }) => {
        assert.equal(events[0].date, "2026-12-18");
        assert.equal(registration, undefined);
        return null;
      },
      EventTOC: () => null,
    },
    "@/components/Map": { default: () => assert.fail("No map") },
    "@/utils/date": { DayUtils: {
      from: (date) => ({ format: () => date }),
      taipeiDate: () => "2026-01-01",
    } },
  });
  const html = renderToStaticMarkup(React.createElement(EventDetail, {
    collection: "scitalks",
    params: { year: "2026", article: "1218-taipei" },
    article: { date: "2026-12-18", title: "Full event title", content: "\n" },
  }));
  assert.match(html, /Full event title/);
  assert.doesNotMatch(html, /<h2|venue|iframe/);
});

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
    "@/components/ExternalLink": { default: loadComponent("ExternalLink", {}), __esModule: true },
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

test("external event links open in a new tab while local links stay in the current tab", () => {
  const EventRow = loadComponent("EventRow", {
    "next/link": { default: ({ children, ...props }) => React.createElement("a", props, children), __esModule: true },
    "@/components/EventCountdown": { default: () => null, __esModule: true },
    "@/components/ExternalLink": { default: loadComponent("ExternalLink", {}), __esModule: true },
    "@/utils/date": { DayUtils: { from: (date) => ({ format: () => date }) } },
  });
  const event = { date: "2026-01-02", title: "Example", type: "conference" };
  const external = renderToStaticMarkup(React.createElement(EventRow, { event: { ...event, href: "https://example.org/" } }));
  const local = renderToStaticMarkup(React.createElement(EventRow, { event: { ...event, href: "/conference/2023/12-conference" } }));
  assert.match(external, /target="_blank"/);
  assert.match(external, /rel="noopener noreferrer"/);
  assert.match(external, /opens in a new tab/);
  assert.doesNotMatch(local, /target=|rel=|opens in a new tab/);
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
