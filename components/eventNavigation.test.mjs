import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { createRequire } from "node:module";
import test from "node:test";
import { renderToStaticMarkup } from "react-dom/server";
import ts from "typescript";
import React from "react";

const require = createRequire(import.meta.url);

function loadComponent(name, dependencies) {
  const source = readFileSync(new URL(`${name}.tsx`, import.meta.url), "utf8");
  const code = ts.transpileModule(source, {
    compilerOptions: {
      module: ts.ModuleKind.CommonJS,
      jsx: ts.JsxEmit.ReactJSX,
    },
  }).outputText;
  const loaded = { exports: {} };
  new Function("require", "module", "exports", code)(
    (id) => dependencies[id] ?? require(id),
    loaded,
    loaded.exports,
  );
  return loaded.exports;
}

function navigation() {
  const state = [];
  const effects = [];
  let index = 0;
  const components = loadComponent("EventNavigation", {
    react: {
      useState(initial) {
        const slot = index++;
        if (!(slot in state)) state[slot] = initial;
        return [
          state[slot],
          (value) => {
            state[slot] = value;
          },
        ];
      },
      useEffect(effect, dependencies) {
        const slot = index++;
        if (!state[slot] || dependencies.some((value, i) => value !== state[slot][i])) {
          state[slot] = dependencies;
          effects.push(effect);
        }
      },
      useMemo(factory, dependencies) {
        const slot = index++;
        if (!state[slot] || dependencies.some((value, i) => value !== state[slot].dependencies[i])) {
          state[slot] = { value: factory(), dependencies };
        }
        return state[slot].value;
      },
    },
    "next/link": { default: "a", __esModule: true },
    "@/components/RegistrationButton": {
      default: () => null,
      __esModule: true,
    },
    "@/utils/date": {},
    "@/utils/eventTime": {},
  });
  return {
    ...components,
    render(component, props) {
      index = 0;
      return component(props);
    },
    runEffects() {
      return effects.splice(0).map((effect) => effect());
    },
  };
}

test("back link uses collection without a query and preserves an existing query", () => {
  for (const [search, expected] of [
    ["", "/events?type=scitalks"],
    [
      "?year=2024&type=meetup&type=sprint",
      "/events?year=2024&type=meetup&type=sprint",
    ],
  ]) {
    const previous = globalThis.window;
    globalThis.window = { location: { search } };
    try {
      const nav = navigation();
      assert.equal(
        nav.render(nav.BackToEvents, { collection: "scitalks" }).props.href,
        "/events?type=scitalks",
      );
      nav.runEffects();
      assert.equal(
        nav.render(nav.BackToEvents, { collection: "scitalks" }).props.href,
        expected,
      );
    } finally {
      globalThis.window = previous;
    }
  }
});

test("TOC includes mixed heading levels in order and tracks the active section", () => {
  const previousWindow = globalThis.window;
  const previousDocument = globalThis.document;
  const headings = ["intro", "agenda", "speakers", "venue"].map((id, i) => ({
    id,
    tagName: ["H2", "H4", "H3", "H2"][i],
    textContent: id,
    getBoundingClientRect: () => ({ top: i * 200 }),
  }));
  const listeners = {};
  globalThis.document = {
    getElementById: () => ({ querySelectorAll: () => headings }),
    documentElement: { scrollHeight: 2000 },
  };
  globalThis.window = {
    scrollY: 0,
    innerHeight: 800,
    addEventListener: (name, callback) => {
      listeners[name] = callback;
    },
    removeEventListener: (name) => {
      delete listeners[name];
    },
  };
  try {
    const nav = navigation();
    assert.equal(nav.render(nav.EventTOC), null);
    const [cleanup] = nav.runEffects();
    let result = nav.render(nav.EventTOC);
    assert.match(result.props.className, /hidden.*lg:block/);
    assert.match(result.props.className, /font-mono text-sm/);
    let html = renderToStaticMarkup(result);
    assert.match(html, /<ul[^>]*><li><a href="#intro" aria-current="location"/);
    assert.match(html, /intro<\/a><ul[^>]*><li><a href="#agenda"/);
    assert.match(html, /agenda<\/a><\/li><li><a href="#speakers"/);
    assert.match(html, /speakers<\/a><\/li><\/ul><\/li><li><a href="#venue"/);
    headings[1].getBoundingClientRect = () => ({ top: 100 });
    listeners.scroll();
    html = renderToStaticMarkup(nav.render(nav.EventTOC));
    assert.match(html, /href="#agenda" aria-current="location"/);
    globalThis.window.scrollY = 1200;
    listeners.scroll();
    result = nav.render(nav.EventTOC);
    assert.match(renderToStaticMarkup(result), /href="#venue" aria-current="location"/);
    cleanup();
    assert.deepEqual(listeners, {});
  } finally {
    globalThis.window = previousWindow;
    globalThis.document = previousDocument;
  }
});

test("TOC excludes empty IDs before applying the threshold and reuses its tree", () => {
  const previousWindow = globalThis.window;
  const previousDocument = globalThis.document;
  let treeReads = 0;
  const headings = ["first", "", "second"].map((id, i) => ({
    id,
    get tagName() { treeReads++; return "H2"; },
    textContent: id || "decoration",
    getBoundingClientRect: () => ({ top: i * 200 }),
  }));
  const listeners = {};
  globalThis.document = {
    getElementById: () => ({ querySelectorAll: () => headings }),
    documentElement: { scrollHeight: 2000 },
  };
  globalThis.window = {
    scrollY: 0, innerHeight: 800,
    addEventListener: (name, callback) => { listeners[name] = callback; },
    removeEventListener: (name) => { delete listeners[name]; },
  };
  try {
    const nav = navigation();
    nav.render(nav.EventTOC, { minSections: 3 });
    nav.runEffects();
    assert.equal(nav.render(nav.EventTOC, { minSections: 3 }), null);

    nav.render(nav.EventTOC, { minSections: 2 });
    const [cleanup] = nav.runEffects();
    let html = renderToStaticMarkup(nav.render(nav.EventTOC, { minSections: 2 }));
    assert.doesNotMatch(html, /decoration|href="#"/);
    assert.match(html, /href="#first" aria-current="location"/);
    const readsAfterBuild = treeReads;
    headings[2].getBoundingClientRect = () => ({ top: 100 });
    listeners.scroll();
    html = renderToStaticMarkup(nav.render(nav.EventTOC, { minSections: 2 }));
    assert.match(html, /href="#second" aria-current="location"/);
    assert.equal(treeReads, readsAfterBuild);
    cleanup();

    headings.splice(0, headings.length, headings[1]);
    nav.render(nav.EventTOC, { minSections: 0 });
    nav.runEffects();
    assert.equal(nav.render(nav.EventTOC, { minSections: 0 }), null);
  } finally {
    globalThis.window = previousWindow;
    globalThis.document = previousDocument;
  }
});

test("event content has no decorative pipe headings", () => {
  for (const path of [
    "contents/sprint/2023/03-hsinchu.mdx",
    "contents/sprint/2023/04-hsinchu.mdx",
    "contents/sprint/2023/05-hsinchu.mdx",
    "contents/sprint/2023/08-hsinchu.mdx",
    "contents/meetup/2023/0705-nycu.mdx",
    "contents/meetup/2023/0805-pydoc.mdx",
  ]) {
    assert.doesNotMatch(readFileSync(path, "utf8"), /^#{3,4}\s+\\\|\s*$/m, path);
  }
});

test("blog TOC includes two sections while the event default requires four", () => {
  const previousWindow = globalThis.window;
  const previousDocument = globalThis.document;
  const headings = ["first", "second"].map((id) => ({
    id, tagName: "H2", textContent: id,
    getBoundingClientRect: () => ({ top: 0 }),
  }));
  let requestedId;
  globalThis.document = {
    getElementById: (id) => { requestedId = id; return { querySelectorAll: () => headings }; },
    documentElement: { scrollHeight: 2000 },
  };
  globalThis.window = {
    scrollY: 0, innerHeight: 800,
    addEventListener: () => {}, removeEventListener: () => {},
  };
  try {
    const blog = navigation();
    const props = { bodyId: "blog-body", minSections: 2 };
    blog.render(blog.EventTOC, props);
    blog.runEffects();
    assert.equal(requestedId, "blog-body");
    assert.equal(blog.render(blog.EventTOC, props).props.children.props.children.length, 2);
    headings.pop();
    blog.render(blog.EventTOC, { ...props, minSections: 3 });
    blog.runEffects();
    assert.equal(blog.render(blog.EventTOC, { ...props, minSections: 3 }), null);
    const event = navigation();
    event.render(event.EventTOC, {});
    event.runEffects();
    assert.equal(event.render(event.EventTOC, {}), null);
  } finally {
    globalThis.window = previousWindow;
    globalThis.document = previousDocument;
  }
});

test("event detail passes its collection to the back link", () => {
  const { default: EventDetail } = loadComponent("EventDetail", {
    "@/components/Content": { RawContent: () => null },
    "@/components/EventNavigation": {
      BackToEvents: ({ collection }) =>
        React.createElement("span", null, collection),
      EventHeader: () => null,
      EventTOC: () => null,
    },
    "@/components/Map": { default: () => null },
    "@/utils/date": {
      DayUtils: { from: () => ({ format: () => "2026-01-01" }) },
    },
  });
  const html = renderToStaticMarkup(
    React.createElement(EventDetail, {
      collection: "sprint",
      params: { year: "2026", article: "example" },
      article: { title: "Example", date: "2026-01-01", content: "" },
    }),
  );
  assert.match(html, /<span>sprint<\/span>/);
});

test("venue requires an address or map and preserves existing formatting", () => {
  const { default: EventDetail } = loadComponent("EventDetail", {
    "@/components/Content": { RawContent: () => null },
    "@/components/EventNavigation": {
      BackToEvents: () => null,
      EventHeader: ({ location }) => React.createElement("header", null, location),
      EventTOC: () => null,
    },
    "@/components/Map": { default: () => React.createElement("iframe") },
    "@/utils/date": { DayUtils: { from: () => ({ format: () => "2023-12-09" }) } },
  });
  const render = (article) => renderToStaticMarkup(React.createElement(EventDetail, {
    collection: "conference",
    params: { year: "2023", article: "12-conference" },
    article: { title: "Report", date: "2023-12-09", content: "", ...article },
  }));
  const report = require("gray-matter")(readFileSync("contents/conference/2023/12-conference.mdx", "utf8"));
  const html = render({ ...report.data, content: report.content });
  assert.match(html, /<header>國立陽明交通大學光復校區電子資訊大樓國際會議廳<\/header>/);
  assert.match(html, /id="venue"/);
  assert.match(html, /href="https:\/\/maps\.app\.goo\.gl\/MttEZQraQ3usSbj47"/);
  assert.match(html, /新竹市大學路 1001 號/);
  assert.doesNotMatch(render({ location: "Hsinchu" }), /id="venue"/);
  assert.match(render({ location: "Place", address: "Address", mapUrl: "https://example.org" }), /<h2 id="venue">Venue<\/h2><p id="venue-map"><a href="https:\/\/example.org">Place \(Address\)<\/a>/);
  assert.match(render({ location: "Place", address: "（地址）" }), /Place（地址）/);
  assert.match(render({ location: "Place", mapUrl: "https://example.org" }), /id="venue"/);
  assert.match(render({ mapEmbed: "https://example.org" }), /id="venue-map"/);
  assert.doesNotMatch(render({ location: "Place", address: "Address", content: "## Venue\nDetails" }), /id="venue"/);
});
