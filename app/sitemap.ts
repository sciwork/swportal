import type { MetadataRoute } from "next";
import { Collection, hasDetailPage } from "@/utils/collection";
import { articlePath, collections, siteUrl } from "@/utils/seo";

export const dynamic = "force-static";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const articles = await new Collection(collections).listAll();
  const paths = [
    "/",
    "/about",
    "/project",
    "/events",
    "/blog",
    "/cookie-policy",
    ...articles.filter(hasDetailPage).map(({ collection, params }) =>
      articlePath(collection, params.year, params.article),
    ),
  ];
  return paths.map((path) => ({ url: siteUrl(path) }));
}
