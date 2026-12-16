import type { Metadata } from "next";

export const collections = [
  "blog",
  "conference",
  "meetup",
  "scitalks",
  "sprint",
  "training",
];

export function siteUrl(path: string) {
  // Netlify preview origins must not become canonical URLs.
  const url = new URL(path, "https://sciwork.dev");
  return path === "/" ? url.origin : url.href;
}

export function articlePath(collection: string, year: string, slug: string) {
  return `/${collection}/${encodeURIComponent(year)}/${encodeURIComponent(slug)}`;
}

export function pageMetadata(
  path: string,
  name: string,
  description: string,
  type: "website" | "article" = "website",
): Metadata {
  const url = siteUrl(path);
  const title = /\bsciwork\b/i.test(name) ? name : `${name} | sciwork`;
  const image = siteUrl("/sciworkbkg.webp");
  return {
    title,
    description,
    alternates: { canonical: url },
    openGraph: {
      title,
      description,
      url,
      siteName: "sciwork",
      type,
      images: [{ url: image, width: 1024, height: 512, type: "image/webp" }],
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
      images: [image],
    },
  };
}
