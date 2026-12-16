import assert from "node:assert/strict";
import test from "node:test";
import { articleSummary, read } from "./markdown.ts";

async function summary(path, collection) {
  return articleSummary(collection, await read(path));
}

test("talks retain speakers and technical titles without agenda markup", async () => {
  const talk = await summary(
    "contents/scitalks/2026/1218-taipei.mdx",
    "scitalks",
  );
  assert.match(talk.title, /apple-design-skill/);
  assert.match(talk.description, /Li-Hung Wang.*19:00.*言文字/);
  assert.doesNotMatch(talk.description, /AgendaTable|discord/i);
  const seminar = await summary(
    "contents/conference/2024/06-seminar.mdx",
    "conference",
  );
  assert.match(
    seminar.description,
    /Visualization.*Chun-Hsu Lai.*CI\/CD.*Chester.*2024-06-22/,
  );
});

test("historical events don't advertise publication times or speaker biographies", async () => {
  const meetup = await summary("contents/meetup/2023/1025-nycu.mdx", "meetup");
  assert.match(meetup.description, /PyLiteracy.*Jonathan Chen.*2023-10-25/);
  assert.doesNotMatch(meetup.description, /undergraduate|2023-10-15/);
  const legacy = await summary("contents/meetup/2023/03-nycu.mdx", "meetup");
  assert.doesNotMatch(legacy.description, /2023-03-11|undefined/);
});

test("reading articles preserves full authored descriptions for the blog list", async () => {
  const article = await read("contents/blog/2024/202402-03-review.mdx", true);
  assert.ok(article.description.length > 200);
  assert.equal(
    article.description,
    (await read("contents/blog/2024/202402-03-review.mdx")).description,
  );
  assert.ok(articleSummary("blog", article).description.length <= 200);
  const fallback = await read(
    "contents/blog/2023/202312-conference-report.mdx",
    true,
  );
  assert.match(
    fallback.description,
    /^First conference for scientific programming/,
  );
  assert.equal(
    (await read("contents/blog/2023/202312-conference-report.mdx")).description,
    undefined,
  );
});

test("blog summaries prefer authored text, then readable article prose", () => {
  const content =
    "## 摘要\n\n<Photo />\n\n使用 [Python](https://python.org) 分析資料。";
  const data = { title: "科學計算", description: "數值方法", content };
  assert.equal(articleSummary("blog", data).description, "數值方法");
  assert.equal(
    articleSummary("blog", { title: data.title, content }).description,
    "使用 Python 分析資料。",
  );
});
