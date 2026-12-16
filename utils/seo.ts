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
  title: string,
  description: string,
  type: "website" | "article" = "website",
  cover?: { url: string; alt?: string },
): Metadata {
  const url = siteUrl(path);
  const image = cover
    ? { url: cover.url, alt: cover.alt || `Image from the blog post: ${title}` }
    : {
        url: siteUrl("/sciworkbkg.webp"),
        alt: "sciwork logo and the tagline science, code, and open source against a binary-code background",
        width: 1024,
        height: 512,
        type: "image/webp",
      };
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
      images: [image],
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
      images: [{ url: image.url, alt: image.alt }],
    },
  };
}
