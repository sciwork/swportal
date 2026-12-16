import { eventTimes } from "./countdown.ts";
import { siteUrl as buildSiteUrl } from "./seo.ts";

const siteUrl = buildSiteUrl("/");

export const organization = {
  "@type": "Organization",
  "@id": `${siteUrl}/#organization`,
  name: "sciwork",
  url: siteUrl,
  email: "contact@sciwork.dev",
  sameAs: [
    "https://github.com/sciwork",
    "https://www.flickr.com/photos/sciwork/",
    "https://www.instagram.com/sciworkdev/",
    "https://www.threads.com/@sciworkdev",
    "https://www.facebook.com/sciworkdev/",
    "https://x.com/sciwork",
    "https://www.linkedin.com/company/sciwork/",
  ],
};

export function serializeJsonLd(value: unknown): string {
  return JSON.stringify(value).replace(/</g, "\\u003c");
}

export function dateOnly(value: unknown): string | undefined {
  const text =
    value instanceof Date && !Number.isNaN(value.valueOf())
      ? value.toISOString().slice(0, 10)
      : typeof value === "string"
        ? value.match(/^\d{4}-\d{2}-\d{2}(?=$|[ T])/)?.[0]
        : undefined;
  if (!text) return undefined;
  const parsed = new Date(`${text}T00:00:00Z`);
  return !Number.isNaN(parsed.valueOf()) &&
    parsed.toISOString().slice(0, 10) === text
    ? text
    : undefined;
}

export function articleStructuredData(
  collection: string,
  route: string,
  article: {
    title?: string;
    description?: string;
    date?: unknown;
    eventDate?: unknown;
    endDate?: unknown;
    eventTime?: string;
    location?: string;
    address?: string;
    author?: unknown;
    content?: string;
  },
) {
  if (!article.title) return undefined;
  const url = buildSiteUrl(route);
  const common = {
    "@context": "https://schema.org",
    name: article.title,
    description: article.description,
    url,
  };
  if (collection === "blog") {
    const authors = (
      Array.isArray(article.author) ? article.author : [article.author]
    ).filter(
      (author): author is string =>
        typeof author === "string" && !!author.trim(),
    );
    return {
      ...common,
      "@type": "BlogPosting",
      headline: article.title,
      datePublished: dateOnly(article.date),
      author: authors.length
        ? authors.map((name) => ({ "@type": "Person", name }))
        : undefined,
      publisher: { "@id": organization["@id"] },
    };
  }

  const startDate = eventStartDate(collection, article);
  if (!startDate || /\breport\b/i.test(article.title)) return undefined;
  const endDate = dateOnly(article.endDate);
  const times = eventTimes({
    type: collection,
    href: route,
    date: startDate,
    endDate,
    time: article.eventTime,
  });
  const taipei = (timestamp: number) =>
    new Date(timestamp + 8 * 60 * 60 * 1000)
      .toISOString()
      .replace(".000Z", "+08:00");
  const location = article.location?.trim();
  let virtualUrl: string | undefined;
  if (location) {
    try {
      const parsed = new URL(location);
      if (
        ["http:", "https:"].includes(parsed.protocol) &&
        /(^|\.)(zoom\.us|gather\.town)$/i.test(parsed.hostname)
      ) {
        virtualUrl = location;
      }
    } catch {
      // Location labels are not necessarily URLs.
    }
  }
  const online =
    !!virtualUrl || /^(?:online(?:\s*\([^)]*\))?|gather\.town)$/i.test(location ?? "");
  return {
    ...common,
    "@type": "Event",
    startDate: times ? taipei(times.start) : startDate,
    endDate: times ? taipei(times.end) : endDate,
    organizer: { "@id": organization["@id"] },
    eventStatus: /\bcancell?ed\b/i.test(article.title)
      ? "https://schema.org/EventCancelled"
      : undefined,
    eventAttendanceMode: online
      ? "https://schema.org/OnlineEventAttendanceMode"
      : undefined,
    location:
      online
        ? virtualUrl ? { "@type": "VirtualLocation", url: virtualUrl } : undefined
        : article.location && !/gather\.town|somewhere/i.test(article.location)
        ? { "@type": "Place", name: article.location, address: article.address }
        : undefined,
  };
}

// Legacy timestamps can be publication dates. New events use a date-only start and eventTime.
export function eventStartDate(
  collection: string,
  article: {
    date?: unknown;
    eventDate?: unknown;
    eventTime?: string;
    content?: string;
  },
) {
  const candidate = dateOnly(article.date);
  const parts = candidate?.split("-").map(Number);
  const months = [
    "January",
    "February",
    "March",
    "April",
    "May",
    "June",
    "July",
    "August",
    "September",
    "October",
    "November",
    "December",
  ];
  const bodyConfirmsDate =
    parts &&
    new RegExp(
      `\\b${months[parts[1] - 1]}\\s+${parts[2]}(?:st|nd|rd|th)?[,]?\\s+${parts[0]}\\b`,
      "i",
    ).test(article.content ?? "");
  return (
    dateOnly(article.eventDate) ??
    (collection === "sprint" ||
    (article.eventTime && (candidate === article.date || bodyConfirmsDate))
      ? candidate
      : undefined)
  );
}
