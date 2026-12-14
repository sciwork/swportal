import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import test from "node:test";

test("exported sprint agenda retains swmailer row selectors and data attributes", async () => {
  const html = await readFile("output/sprint/2026/03-taipei.html", "utf8");
  const agenda = html.split('<h2 id="agenda"')[1]?.split("<h2 id=")[0];
  assert.ok(agenda, "Agenda section must be present in exported HTML");
  const rows = [
    ...agenda.matchAll(/<div\s+data-agenda-row="true"\s+class="([^"]+)"/g),
  ];
  assert.equal(rows.length, 8);
  for (const [, classes] of rows) {
    const tokens = classes.split(/\s+/);
    assert.ok(tokens.includes("flex-col"));
    assert.ok(tokens.includes("lg:flex-row"));
  }
  assert.equal((agenda.match(/data-agenda-time="true"/g) ?? []).length, 8);
  assert.equal((agenda.match(/data-agenda-session="true"/g) ?? []).length, 8);
});
