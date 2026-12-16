import assert from "node:assert/strict";
import test from "node:test";
import { articleSummary, read } from "./markdown.ts";
import { pageMetadata } from "./seo.ts";

test("page metadata preserves exact browser and social titles", () => {
  for (const title of [
    "sciwork",
    "events. | sciwork",
    "A talk about Python",
    "sciwork: an authored title",
  ]) {
    const metadata = pageMetadata("/example", title, "Description");
    assert.equal(metadata.title, title);
    assert.equal(metadata.openGraph.title, title);
    assert.equal(metadata.twitter.title, title);
  }
});

test("social covers use article context without assuming Flickr dimensions", () => {
  const url = "https://live.staticflickr.com/example.jpg";
  const metadata = pageMetadata("/blog/example", "Example post", "Description", "article", { url });
  const image = { url, alt: "Image from the blog post: Example post" };
  assert.deepEqual(metadata.openGraph.images, [image]);
  assert.deepEqual(metadata.twitter.images, [image]);
  const custom = pageMetadata("/blog/example", "Example post", "Description", "article", { url, alt: "A custom description" });
  assert.deepEqual(custom.openGraph.images, [{ url, alt: "A custom description" }]);
  assert.deepEqual(custom.twitter.images, [{ url, alt: "A custom description" }]);
  const fallback = pageMetadata("/example", "Example", "Description");
  assert.equal(fallback.openGraph.images[0].url, "https://sciwork.dev/sciworkbkg.webp");
  assert.equal(fallback.openGraph.images[0].width, 1024);
  assert.equal(fallback.openGraph.images[0].height, 512);
});

async function summary(path, collection) {
  return articleSummary(collection, await read(path));
}

test("talks retain speakers and technical titles without agenda markup", async () => {
  const talk = await summary(
    "contents/scitalks/2026/1218-taipei.mdx",
    "scitalks",
  );
  assert.equal(talk.title, (await read("contents/scitalks/2026/1218-taipei.mdx")).title);
  assert.match(talk.description, /Li-Hung Wang.*19:00.*言文字/);
  assert.doesNotMatch(talk.description, /AgendaTable|discord/i);
  const seminar = await summary(
    "contents/conference/2024/06-seminar.mdx",
    "conference",
  );
  assert.match(
    seminar.description,
    /Visualization.*Chun-Hsu Lai.*2024\/06\/22/,
  );
});

test("historical events don't advertise publication times or speaker biographies", async () => {
  const meetup = await summary("contents/meetup/2023/1025-nycu.mdx", "meetup");
  assert.match(meetup.description, /PyLiteracy.*Jonathan Chen.*2023\/10\/25/);
  assert.doesNotMatch(meetup.description, /undergraduate|2023-10-15/);
  const legacy = await summary("contents/meetup/2023/03-nycu.mdx", "meetup");
  assert.match(legacy.description, /^Meetup 2023 March in NYCU · 18:30/);
  assert.doesNotMatch(legacy.description, /2023-03-11|undefined/);
});

test("undated events retain the title and distinct topics without guessing a date", () => {
  const data = {
    title: "March meetup",
    date: "2023-03-11 15:08",
    eventTime: "18:30 - 21:30",
    location: "NYCU",
    content: "## Talks\n\n### March meetup\n\n### Numerical methods",
  };
  assert.equal(
    articleSummary("meetup", data).description,
    "March meetup · Numerical methods · 18:30 – 21:30, NYCU",
  );
  assert.equal(
    articleSummary("meetup", { ...data, description: data.title, content: "" }).description,
    "March meetup · 18:30 – 21:30, NYCU",
  );
  assert.equal(
    articleSummary("meetup", { ...data, description: "A community gathering" }).description,
    "March meetup · A community gathering · 18:30 – 21:30, NYCU",
  );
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

test("long blog summaries prefer the last complete sentence that fits", () => {
  const content = "First sentence. " + "Long continuation ".repeat(20);
  assert.equal(articleSummary("blog", { title: "Title", content }).description, "First sentence.");
  const chinese = "第一句。" + "後續內容".repeat(60);
  assert.equal(articleSummary("blog", { title: "標題", description: chinese, content: "" }).description, "第一句。");
  assert.ok(articleSummary("blog", { title: "Title", description: "word ".repeat(50), content: "" }).description.endsWith("…"));
});

test("event summaries format structured dates and retain complete topics", () => {
  const data = {
    title: "Community meetup",
    date: "2026-12-18",
    endDate: "2026-12-19",
    eventTime: "19:00-21:00",
    location: "Taipei",
    content: `## Talks\n\n### A complete topic\n\n### ${"Very long topic ".repeat(20)}`,
  };
  const result = articleSummary("meetup", data);
  assert.equal(result.title, data.title);
  assert.equal(result.description, "A complete topic · 2026/12/18 – 2026/12/19, 19:00 – 21:00, Taipei");
  const repeated = articleSummary("meetup", { ...data, description: data.title });
  assert.equal(repeated.description, result.description);
  const detailsOnly = articleSummary("training", { ...data, description: data.title, content: "" });
  assert.equal(detailsOnly.description, "2026/12/18 – 2026/12/19, 19:00 – 21:00, Taipei");
  const undated = articleSummary("meetup", { title: "Meeting", content: "" });
  assert.equal(undated.description, "Meeting");
});

test("event summaries reserve space for details and omit subjects without room", () => {
  const data = {
    title: "Meetup",
    date: "2026-12-18",
    eventDate: "2026-12-18",
    location: "Taipei",
    content: "## Talks\n\n### A complete topic",
  };
  const longSummary = articleSummary("meetup", { ...data, description: "Long summary ".repeat(30) }).description;
  assert.ok(Array.from(longSummary).length <= 200);
  assert.match(longSummary, / · 2026\/12\/18, Taipei$/);
  const noBudget = articleSummary("meetup", { ...data, location: "x".repeat(187) }).description;
  assert.equal(noBudget, `2026/12/18, ${"x".repeat(187)}`);
  assert.doesNotMatch(noBudget, / · …/);
});
