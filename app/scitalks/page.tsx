import { Metadata } from "next";
import NextLink from "next/link";
import { ArticleType, Collection } from "@/utils/collection";
import { ArticleCard } from "@/components/ArticleCard";

export const metadata: Metadata = {
  title: "scitalks",
};

const Page: React.FC = async () => {
  const collection = new Collection("scitalks");
  const scitalks = await collection.listByYear();

  return (
    <section>
      <p>
        scitalks is sciwork&apos;s series of tech meetups. Topics include AI
        applications, software tools, data visualization, web technologies,
        high-performance computing, numerical computing, and more.
      </p>
      <p>
        Each session focuses on one topic. Speakers share real cases from their
        research, development, or daily work: the problem they set out to solve,
        why they chose their tools and methods, what went wrong during
        implementation, and how they found the cause and adjusted.
      </p>
      <p>
        After the talk, we&apos;ll spend an hour on networking at Sharing Tables,
        where attendees swap experiences and favorite tools. We&apos;ll help you
        find like-minded people. Whether you&apos;re new to the topic or already
        have hands-on experience, bring anything related you&apos;d like to talk
        about!
      </p>
      {Array.from(scitalks.keys()).map((year) => {
        const articles = scitalks.get(year) || [];
        return (
          <div key={year} className="mb-10">
            <h3>scitalks {year}</h3>
            <ul>
              {articles.map((article: ArticleType) => (
                <NextLink
                  className="no-underline"
                  key={`${article.params.year}/${article.params.article}`}
                  href={`/scitalks/${article.params.year}/${article.params.article}`}
                >
                  <ArticleCard article={article}></ArticleCard>
                </NextLink>
              ))}
            </ul>
          </div>
        );
      })}
    </section>
  );
};

export default Page;
