import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import test from "node:test";
import { runInNewContext } from "node:vm";

const code = await readFile(
  new URL("../public/ga-destroyer.js", import.meta.url),
  "utf8",
);

for (const [cookie, measurementId, allowed] of [
  ["", "G-TEST123456", false],
  ["__sciwork_is_cookie_consented=rejected", "G-TEST123456", false],
  ["__sciwork_is_cookie_consented=accepted-extra", "G-TEST123456", false],
  ["other=1; __sciwork_is_cookie_consented=accepted", "G-TEST123456", true],
  ["__sciwork_is_cookie_consented=accepted", undefined, false],
  ["__sciwork_is_cookie_consented=accepted", "invalid", false],
]) {
  test(`GA loading with cookie ${cookie || "absent"} and ID ${measurementId || "absent"}`, () => {
    const requests = [];
    const window = {};
    const document = {
      cookie,
      currentScript: { dataset: { measurementId } },
      createElement: () => ({}),
      head: { appendChild: (element) => requests.push(element.src) },
    };
    runInNewContext(code, { window, document, Date });
    assert.equal(window.sciworkConsentEnabled, true);
    assert.equal(requests.length, allowed ? 1 : 0);
    if (allowed)
      assert.equal(
        requests[0],
        `https://www.googletagmanager.com/gtag/js?id=${measurementId}`,
      );
  });
}
