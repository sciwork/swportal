import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { access, readFile } from "node:fs/promises";
import test from "node:test";
import { pathToFileURL } from "node:url";
import { globSync } from "glob";

const covers = {
  "blog/2023/202312-conference-report.html": "https://live.staticflickr.com/65535/53399144411_55f1043df0_z.jpg",
  "blog/2024/202312-review.html": "https://live.staticflickr.com/65535/53441062517_71bcc9abf6_k.jpg",
  "blog/2024/202401-review.html": "https://live.staticflickr.com/65535/53566496223_d949a3125a_z.jpg",
  "blog/2024/202402-03-review.html": "https://live.staticflickr.com/65535/53622539048_b0515668be_z.jpg",
};

function headTags(head, tag) {
  return [...head.matchAll(new RegExp(`<${tag}\\s+[^>]*>`, "g"))].map(
    ([element]) => Object.fromEntries(
      [...element.matchAll(/([\w:-]+)="([^"]*)"/g)].map(([, key, value]) => [key, value]),
    ),
  );
}

test("every public page has matching canonical, social and sitemap URLs", async () => {
  const origin = "https://sciwork.dev";
  const sitemap = await readFile("output/sitemap.xml", "utf8");
  const urls = [...sitemap.matchAll(/<loc>(.*?)<\/loc>/g)].map((m) => m[1]);
  const pages = globSync("**/*.html", {
    cwd: "output",
    ignore: ["404.html", "_not-found.html"],
  });
  for (const page of Object.keys(covers)) assert.ok(pages.includes(page), page);
  assert.equal(urls.length, pages.length);
  for (const page of pages) {
    const url = page === "index.html"
      ? origin
      : `${origin}/${page.slice(0, -5)}`;
    assert.ok(urls.includes(url), url);
    const html = await readFile(`output/${page}`, "utf8");
    const head = html.split("</head>")[0];
    const title = head.match(/<title>(.+?)<\/title>/)?.[1];
    const meta = headTags(head, "meta");
    const links = headTags(head, "link");
    const value = (key) =>
      meta.find((tag) => tag.name === key || tag.property === key)?.content;
    const description = value("description");
    assert.ok(title && description, page);
    assert.doesNotMatch(description, /AgendaTable|&lt;|undefined|\n/);
    assert.equal(links.find((tag) => tag.rel === "canonical")?.href, url, page);
    assert.equal(value("og:url"), url, page);
    assert.equal(value("twitter:card"), "summary_large_image", page);
    const isBlogDetail = /^blog\/[^/]+\/[^/]+\.html$/.test(page);
    let cover;
    if (isBlogDetail) {
      const article = html.match(/<article\b[^>]*>([\s\S]*?)<\/article>/)?.[1];
      assert.ok(article, `${page} must contain an article`);
      cover = headTags(article, "img")
        .find((tag) => tag.src?.startsWith("https://live.staticflickr.com/"))?.src;
    }
    if (covers[page]) assert.equal(cover, covers[page], page);
    const image = cover ?? `${origin}/sciworkbkg.webp`;
    for (const prefix of ["og", "twitter"]) {
      assert.equal(value(`${prefix}:title`), title, page);
      assert.equal(value(`${prefix}:description`), description, page);
      assert.equal(value(`${prefix}:image`), image, page);
      assert.ok(value(`${prefix}:image:alt`), page);
    }
    assert.equal(value("og:image:alt"), value("twitter:image:alt"), page);
    if (cover) {
      for (const key of ["og:image:width", "og:image:height", "og:image:type"]) {
        assert.equal(value(key), undefined, page);
      }
    } else {
      assert.equal(value("og:image:width"), "1024", page);
      assert.equal(value("og:image:height"), "512", page);
      assert.equal(value("og:image:type"), "image/webp", page);
    }
  }
});

test("browser and social titles match the page and authored detail titles", async () => {
  const titles = {
    "index.html": "sciwork",
    "events.html": "events. | sciwork",
    "project.html": "projects. | sciwork",
    "blog.html": "blog. | sciwork",
    "about.html": "about. | sciwork",
    "cookie-policy.html": "cookie policy. | sciwork",
    "scitalks/2026/1218-taipei.html": "scitalks 2026 December: No Design Background Required: Reviewing UI with apple-design-skill",
  };
  for (const [page, title] of Object.entries(titles)) {
    const head = (await readFile(`output/${page}`, "utf8")).split("</head>")[0];
    assert.equal(head.match(/<title>(.+?)<\/title>/)?.[1], title, page);
    const meta = headTags(head, "meta");
    for (const key of ["og:title", "twitter:title"]) {
      assert.equal(meta.find((tag) => tag.name === key || tag.property === key)?.content, title, page);
    }
  }
});

test("homepage description matches the About introduction", async () => {
  const home = await readFile("output/index.html", "utf8");
  const introduction = await readFile("contents/about/introduction.mdx", "utf8");
  const description = headTags(home.split("</head>")[0], "meta")
    .find((tag) => tag.name === "description")?.content;
  assert.equal(
    description,
    introduction.split("\n\n")[1].replace(/\s+/g, " ").split(". ")[0] + ".",
  );
});

test("404 stays out of search and branded icons are published", async () => {
  const error = await readFile("output/404.html", "utf8");
  assert.match(error.split("</head>")[0], /<title>Page not found<\/title>/);
  assert.match(error, /name="robots" content="noindex"/);
  assert.doesNotMatch(error, /rel="canonical"|property="og:url"/);
  const home = await readFile("output/index.html", "utf8");
  for (const asset of ["favicon.ico", "apple-touch-icon.png", "icons/favicon-16x16.png", "icons/favicon-32x32.png"]) {
    assert.ok(home.includes(`href="/${asset}"`), asset);
    await access(`output/${asset}`);
  }
});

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

test("exported articles reference their local images independently of the page URL", async () => {
  for (const [page, images] of [
    ["blog/2023/202312-conference-report", ["/conference/2023/talk-in-a-snapshot.webp"]],
    ["training/2024/08-nasatops", [
      "/training/2024/sciwork_closed_cohort_training.webp",
      "/training/2024/TOPS-LinkedIn-Badge.webp",
    ]],
  ]) {
    const html = await readFile(`output/${page}.html`, "utf8");
    for (const image of images) {
      assert.ok(html.includes(`src="${image}"`), `${page} should reference ${image}`);
      assert.ok((await readFile(`output${image}`)).length > 0, `${image} should exist`);
    }
  }
});

test("seminar agenda includes parallel sessions and their details in exported HTML", async () => {
  const html = await readFile("output/conference/2024/06-seminar.html", "utf8");
  const agenda = html.split('<h2 id="agenda"')[1]?.split('<h2 id="talks-in-seminar"')[0];
  assert.ok(agenda, "Agenda section must be present");
  for (const text of ["09:30 - 10:00", "13:00 - 14:30", "15:00 - 16:30", "Room 1", "Room 2", "Room 3", "Talk", "Sprint", "Tutorial", "Kuan-Wei Chiu", "Quentin", "Chester Cheng", "Li-Hung Wang"]) {
    assert.ok(agenda.includes(text), `Agenda must include ${text}`);
  }
  assert.match(agenda, /href="#coding-sprint"/);
  assert.match(agenda, /href="#about-tutorial"/);
});

test("conference articles preserve meaningful headings and a single registration link", async () => {
  const report = await readFile("output/blog/2023/202312-conference-report.html", "utf8");
  assert.match(report, /sciwork 2023 Conference Report/);
  assert.match(report, /Yung-Yu Chen/);
  assert.match(report, /href="https:\/\/conf2023\.sciwork\.dev\/"/);
  for (const id of ["event-album", "humble-data", "scientific-programming", "social-function", "technical-sharing", "humble-data-workshop", "more-code-and-results"]) {
    assert.ok(report.includes(`<h2 id="${id}"`), `${id} must be a main section`);
  }
  const seminar = await readFile("output/conference/2024/06-seminar.html", "utf8");
  for (const id of ["agenda", "talks-in-seminar", "coding-sprint", "about-tutorial"]) {
    assert.ok(seminar.includes(`<h2 id="${id}"`), `${id} must be a main section`);
  }
  assert.ok(seminar.includes('<h2 id="project-list"'));
  for (const id of ["modmesh", "sciwork-portal", "pydoc-zhtw", "pyliteracy"]) {
    assert.ok(seminar.includes(`<h3 id="${id}"`), `${id} must be a project heading`);
  }
  const talks = seminar.split('<h2 id="talks-in-seminar"')[1]?.split('<h2 id="coding-sprint"')[0];
  assert.ok(talks);
  assert.doesNotMatch(talks, /: - Speaker/);
  for (const name of ["Chun-Hsu Lai", "Chester", "Dr. Pochung Chen", "Dr. Ying-Jer Kao", "Kuan-Wei Chiu", "Quentin", "Li-Hung Wang"]) {
    assert.ok(talks.includes(name), `Talks must include ${name}`);
  }
  assert.equal((seminar.match(/href="https:\/\/sciwork\.kktix\.cc\/events\/sciworkseminar-202406"/g) ?? []).length, 1);
});

test("external events appear in the listing without generating local detail pages", async () => {
  const events = await readFile("output/events.html", "utf8");
  const sitemap = await readFile("output/sitemap.xml", "utf8");
  for (const [page, url] of [
    ["2023/12-conference", "https://conf2023.sciwork.dev/"],
    ["2024/12-conference", "https://conf2024.sciwork.dev/"],
    ["2025/06-seminar", "https://seminar2025.sciwork.dev/"],
    ["2025/12-conference", "https://conf2025.sciwork.dev/"],
    ["2026/06-seminar", "https://seminar2026.sciwork.dev/"],
    ["2026/12-conference", "https://conf2026.sciwork.dev/"],
  ]) {
    assert.ok(events.includes(url), `Events must include ${url}`);
    assert.ok(!sitemap.includes(`/conference/${page}`), `Sitemap must exclude ${page}`);
    await assert.rejects(access(`output/conference/${page}.html`), { code: "ENOENT" });
  }
  assert.ok(sitemap.includes("/blog/2023/202312-conference-report"));
  await access("output/blog/2023/202312-conference-report.html");
  assert.ok(sitemap.includes("/blog/2024/202401-review"));
  await access("output/blog/2024/202401-review.html");
});
