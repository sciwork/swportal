import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { readFile } from "node:fs/promises";
import test from "node:test";
import { pathToFileURL } from "node:url";

test(
  "swmailer reads the migrated sprint export",
  { skip: !process.env.SWMAILER_PARSER },
  () => {
    const url = pathToFileURL("output/sprint/2026/11-taipei.html").href;
    const output = execFileSync(
      "python3",
      [process.env.SWMAILER_PARSER, "--event-url", url],
      { encoding: "utf8" },
    );
    assert.deepEqual(JSON.parse(output), {
      event_url: url,
      event_name: "scisprint 2026 Nov in Taipei",
      event_date: "2026/11/07",
      event_time: "10:00 - 17:00",
      venue:
        "Happ. 小樹屋｜香杉分館 501 (104 臺北市中山區集英里民權西路56號5樓)",
      agenda: [
        "10:00 - 10:30 Check-in",
        "10:30 - 11:00 Project Introduction",
        "11:00 - 12:00 Coding Session",
        "12:00 - 13:30 Lunch Break",
        "13:30 - 14:30 Coding Session",
        "14:30 - 15:30 Group Discussion",
        "15:30 - 16:30 Final Sprint",
        "16:30 - 17:00 Closing",
      ],
      projects: [
        "solvcon",
        "Pydoc-zhtw",
        "werilog",
        "sciwork portal",
        "pyLiteracy",
      ],
    });
  },
);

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
