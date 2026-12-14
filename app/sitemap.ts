import type { MetadataRoute } from "next";
import { Collection } from "@/utils/collection";
import { collections, siteUrl } from "@/utils/seo";

export const dynamic = "force-static";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const articles = await new Collection(collections).listAll();
  const paths = [
    "/",
    "/about",
    "/project",
    "/events",
    "/blog",
    ...articles.map(({ collection, params }) =>
      `/${collection}/${encodeURIComponent(params.year)}/${encodeURIComponent(params.article)}`,
    ),
  ];
  return paths.map((path) => ({ url: siteUrl(path) }));
}
