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
      useEffect(effect) {
        effects.push(effect);
      },
    },
    "next/link": { default: "a", __esModule: true },
    "@/components/RegistrationButton": {
      default: () => null,
      __esModule: true,
    },
    "@/utils/date": {},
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
    tagName: ["H2", "H1", "H2", "H1"][i],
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
    assert.deepEqual(
      result.props.children.map((link) => link.props.href),
      headings.map((h) => `#${h.id}`),
    );
    assert.equal(result.props.children[0].props["aria-current"], "location");
    globalThis.window.scrollY = 1200;
    listeners.scroll();
    result = nav.render(nav.EventTOC);
    assert.equal(result.props.children[3].props["aria-current"], "location");
    cleanup();
    assert.deepEqual(listeners, {});
  } finally {
    globalThis.window = previousWindow;
    globalThis.document = previousDocument;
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
    assert.equal(blog.render(blog.EventTOC, props).props.children.length, 2);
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
