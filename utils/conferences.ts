const months =
  "January February March April May June July August September October November December".split(
    " ",
  );

// Snapshot of editions without local event pages, for offline builds.
const archive = [
  {
    series: "conf",
    date: "2024-12-14",
    location: "National Taiwan University",
  },
  {
    series: "conf",
    date: "2025-12-13",
    endDate: "2025-12-14",
    location: "National Taiwan University",
  },
  {
    series: "conf",
    date: "2026-12-05",
    location: "NTUT Pioneer International R&D Building, Room 402 & 403",
  },
  {
    series: "seminar",
    date: "2025-06-14",
    location: "National Yang Ming Chiao Tung University",
  },
  {
    series: "seminar",
    date: "2026-06-13",
    location: "National Yang Ming Chiao Tung University",
  },
];

export function parseEdition(html: string) {
  const year = html.match(
    /<title[^>]*>sciwork(?: conference| seminar)? (20\d\d)<\/title>/i,
  )?.[1];
  // Both sites show the date and venue in adjacent blocks in the hero.
  const match = html.match(
    />([A-Z][a-z]+) (\d{1,2})(?:st|nd|rd|th)?(?:\s*[-–]\s*(\d{1,2}))?(?:, (\d{4}))?<\/(?:p|div)>\s*<(?:div|p)\b[^>]*>([^<]+)</,
  );
  if (!year || !match || (match[4] && match[4] !== year)) return;
  const month = months.indexOf(match[1]) + 1;
  const start = Number(match[2]);
  const end = Number(match[3] ?? match[2]);
  if (
    !month ||
    start < 1 ||
    end < start ||
    end > new Date(Date.UTC(Number(year), month, 0)).getUTCDate()
  )
    return;
  const iso = (day: number) =>
    `${year}-${String(month).padStart(2, "0")}-${String(day).padStart(2, "0")}`;
  return {
    date: iso(start),
    endDate: end > start ? iso(end) : undefined,
    location: match[5].trim().replaceAll("&amp;", "&"),
  };
}

export async function getConferences(currentYear: number) {
  const editions = new Map<
    string,
    { series: string; date: string; endDate?: string; location: string }
  >(archive.map((item) => [item.series + item.date.slice(0, 4), item]));
  const hosts = [];
  const links = new Map<string, string>();
  for (const series of ["conf", "seminar"]) {
    // Editions through 2026 have a verified local snapshot.
    for (let year = 2027; year <= currentYear; year++) {
      hosts.push({ series, host: series + year });
    }
    hosts.push({ series, host: series });
  }
  const results = await Promise.all(
    hosts.map(async ({ series, host }) => {
      const url = `https://${host}.sciwork.dev/`;
      try {
        const response = await fetch(url, {
          signal: AbortSignal.timeout(5000),
        });
        if (!response.ok) throw new Error(`HTTP ${response.status}`);
        const edition = parseEdition(await response.text());
        if (
          !edition ||
          (host !== series && host !== series + edition.date.slice(0, 4))
        )
          throw new Error("Unknown edition format");
        return { series, url, ...edition };
      } catch (error) {
        console.warn(`Could not refresh ${url}: ${error}`);
      }
    }),
  );
  for (const item of results) {
    if (!item) continue;
    const key = item.series + item.date.slice(0, 4);
    editions.set(key, item);
    // Prefer the permanent year URL over the rotating homepage.
    if (!links.has(key)) links.set(key, item.url);
  }
  return Array.from(editions, ([host, item]) => ({
    type: "conference",
    title: `sciwork ${item.series === "conf" ? "conference" : "seminar"} ${item.date.slice(0, 4)}`,
    href: links.get(host) ?? `https://${host}.sciwork.dev/`,
    date: item.date,
    endDate: item.endDate,
    location: item.location,
  }));
}
