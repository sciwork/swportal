import { globby } from "globby";
import { Metadata, ResolvingMetadata } from "next";
import path from "path";
import Link from "next/link";
import { faArrowLeft } from "@fortawesome/free-solid-svg-icons";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import constants from "@/configurations/constants";
import { RawContent } from "@/components/Content";
import JsonLd from "@/components/JsonLd";
import { DayUtils } from "@/utils/date";
import { repeatedEventDetails } from "@/utils/eventSummary";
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

    return articles.map(({ params }) => params);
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
    const date = DayUtils.from(articleData.eventDate ?? articleData.date);
    const repeated = repeatedEventDetails(
      articleData.content,
      date.format("YYYY-MM-DD"),
      articleData.eventTime,
      articleData.location,
    );
    const endDate = articleData.endDate && DayUtils.from(articleData.endDate);
    const dateRepeated =
      repeated.date &&
      (!endDate ||
        repeatedEventDetails(articleData.content, endDate.format("YYYY-MM-DD"))
          .date);
    const hideSummary =
      !blog &&
      dateRepeated &&
      (!articleData.eventTime || repeated.time) &&
      (!articleData.location || repeated.location);
    return (
      <article>
        {structuredData && <JsonLd data={structuredData} />}
        <Link
          href={blog ? "/blog" : `/events?type=${collection}`}
          className="font-mono text-sm tracking-wider no-underline hover:underline"
        >
          <FontAwesomeIcon icon={faArrowLeft} />{" "}
          {blog ? "Blog" : `${collection} events`}
        </Link>
        <h1 className="mb-7 mt-5 max-w-5xl text-balance text-4xl leading-[1.1] md:text-6xl">
          {articleData.title}
        </h1>
        <div className="grid gap-8 border-t border-neutral-300 pt-8 lg:grid-cols-[15rem_minmax(0,1fr)] lg:gap-14">
          <aside
            className={`${hideSummary ? "hidden lg:flex" : "flex"} flex-col gap-3 border-l-2 border-red-600 pl-5 text-sm lg:sticky lg:top-28 lg:self-start`}
          >
            {(showDate || !blog) && (
              <div
                className={`font-mono uppercase tracking-wide text-neutral-950 ${!blog && dateRepeated ? "hidden lg:block" : ""}`}
              >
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
            {articleData.eventTime && (
              <span className={!blog && repeated.time ? "hidden lg:block" : ""}>
                {articleData.eventTime}
              </span>
            )}
            {articleData.location && (
              <span
                className={!blog && repeated.location ? "hidden lg:block" : ""}
              >
                {articleData.location}
              </span>
            )}
          </aside>
          <div className="reading max-w-3xl">
            <RawContent content={articleData.content} />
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
