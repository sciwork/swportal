import { globby } from "globby";
import { Metadata, ResolvingMetadata } from "next";
import path from "path";
import Link from "next/link";
import { faArrowLeft } from "@fortawesome/free-solid-svg-icons";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import constants from "@/configurations/constants";
import { RawContent } from "@/components/Content";
import EventDetail from "@/components/EventDetail";
import { EventTOC } from "@/components/EventNavigation";
import JsonLd from "@/components/JsonLd";
import { DayUtils } from "@/utils/date";
import * as markdown from "@/utils/markdown";
import { siteUrl } from "@/utils/seo";
import { articleStructuredData } from "@/utils/structuredData";

type ParamsType = {
  year: string;
  article: string;
};

type ArticleDataType = markdown.FrontmatterType & {
  content: string;
};

export type ArticleType = {
  collection: string;
  params: ParamsType;
  article: ArticleDataType;
};

export const hasDetailPage = ({ collection, article }: ArticleType) =>
  collection === "blog" || !article.externalUrl;

export class Collection {
  collections: string[];

  constructor(collections: string | string[]) {
    this.collections = Array.isArray(collections) ? collections : [collections];
  }

  static async getArticleData(
    collection: string,
    year: string,
    article: string,
  ): Promise<ArticleDataType> {
    const filePath = path.join(
      constants.CONTENT_DIR,
      collection,
      year,
      `${article}.mdx`,
    );
    const data = await markdown.read(filePath);

    return data;
  }

  async listAll(): Promise<ArticleType[]> {
    // Get articles from all collections
    const allArticles = await Promise.all(
      this.collections.map(async (collection) => {
        const dirPath = path.join(constants.CONTENT_DIR, collection);
        const filePaths = await globby([dirPath], {
          expandDirectories: { extensions: ["mdx"] },
        });

        const rawData = await Promise.all(
          filePaths.map(async (filePath) => {
            // extract year and article from filePath
            const [year, article] = filePath.split("/").slice(-2);
            const articleName = article.replace(".mdx", "");

            // work around for ${collection}/index.mdx case
            if (year === collection && article === "index.mdx") {
              return null;
            }

            const articleData = await Collection.getArticleData(
              collection,
              year,
              articleName,
            );

            return {
              collection: collection,
              params: {
                year,
                article: articleName,
              },
              article: articleData,
            };
          }),
        );

        return rawData.filter((p) => p !== null);
      }),
    );

    // Flatten and sort all articles by date descending
    return allArticles.flat().sort((a, b) => {
      const dateA = DayUtils.from(a.article.date);
      const dateB = DayUtils.from(b.article.date);

      if (dateB.isAfter(dateA)) {
        return 1;
      }

      return -1;
    });
  }
}

type BuildCollectionType = {
  showAuthor?: boolean;
  showDate?: boolean;
};

export const buildCollection = (
  collection: string,
  { showAuthor, showDate }: BuildCollectionType = {},
) => {
  const collectionData = new Collection([collection]);
  const generateStaticParams = async (): Promise<ParamsType[]> => {
    const articles = await collectionData.listAll();

    return articles.filter(hasDetailPage).map(({ params }) => params);
  };

  const generateMetadata = async (
    { params }: { params: Promise<ParamsType> },
    parent: ResolvingMetadata,
  ): Promise<Metadata> => {
    // read route params
    const { year, article } = await params;

    // optionally access and extend (rather than replace) parent metadata
    const previousImages = (await parent).openGraph?.images || [];

    // get mdx metadata
    const articleData = await Collection.getArticleData(
      collection,
      year,
      article,
    );

    return {
      title: articleData.title,
      description: articleData.description,
      alternates: {
        canonical: siteUrl(
          `/${collection}/${encodeURIComponent(year)}/${encodeURIComponent(article)}`,
        ),
      },
      openGraph: {
        title: articleData.title,
        description: articleData.description,
        url: `/${collection}/${year}/${article}`,
        type: collection === "blog" ? "article" : "website",
        images: [...previousImages],
      },
      twitter: {
        card: "summary_large_image",
        title: articleData.title,
        description: articleData.description,
      },
    };
  };

  const Page = async ({
    params,
  }: {
    params: Promise<{ year: string; article: string }>;
  }) => {
    const { year, article } = await params;
    const articleData = await Collection.getArticleData(
      collection,
      year,
      article,
    );

    const blog = collection === "blog";
    const structuredData = articleStructuredData(
      collection,
      `/${collection}/${year}/${article}`,
      articleData,
    );
    if (!blog)
      return (
        <article className="event-detail">
          {structuredData && <JsonLd data={structuredData} />}
          <EventDetail
            collection={collection}
            params={{ year, article }}
            article={articleData}
          />
        </article>
      );
    const date = DayUtils.from(articleData.eventDate ?? articleData.date);
    const endDate = articleData.endDate && DayUtils.from(articleData.endDate);
    return (
      <article>
        {structuredData && <JsonLd data={structuredData} />}
        <Link
          href="/blog"
          className="action-link"
        >
          <FontAwesomeIcon icon={faArrowLeft} /> Back to blog
        </Link>
        <h1 className="mb-7 mt-5 max-w-5xl text-balance text-4xl leading-[1.1] md:text-5xl">
          {articleData.title}
        </h1>
        <div className="border-t border-neutral-300 pt-8">
          <div className="article-toc-layout">
            <aside className="mb-8 flex flex-col items-start gap-3 text-sm lg:sticky lg:top-28 lg:col-start-2 lg:row-start-1 lg:mb-0 lg:max-h-[calc(100vh-8rem)] lg:self-start lg:overflow-y-auto">
              {showDate && (
                <div className="font-mono text-neutral-950">
                  <time dateTime={date.format("YYYY-MM-DD")}>
                    {date.format(DayUtils.displayFormat)} ({date.format("ddd")})
                  </time>
                  {endDate && (
                    <>
                      {" "}
                      –{" "}
                      <time dateTime={endDate.format("YYYY-MM-DD")}>
                        {endDate.format(DayUtils.displayFormat)} (
                        {endDate.format("ddd")})
                      </time>
                    </>
                  )}
                </div>
              )}
              {showAuthor && articleData.author && (
                <span>By {articleData.author}</span>
              )}
              {articleData.eventTime && <span>{articleData.eventTime}</span>}
              {articleData.location && <span>{articleData.location}</span>}
              <EventTOC bodyId="blog-body" minSections={2} />
            </aside>
            <div className="reading max-w-3xl" id="blog-body">
              <RawContent content={articleData.content} />
            </div>
          </div>
        </div>
      </article>
    );
  };

  return {
    generateStaticParams,
    generateMetadata,
    Page,
  };
};
