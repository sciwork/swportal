import Image from "next/image";
import Link from "next/link";
import { faArrowRight } from "@fortawesome/free-solid-svg-icons";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import Wave from "@/components/Wave";
import type { ArticleType } from "@/utils/collection";
import { DayUtils } from "@/utils/date";
import { flickrCover } from "@/utils/flickrCover";

export default function BlogList({ blogs }: { blogs: ArticleType[] }) {
  return (
    <>
      <h1 className="index-title">
        blog<span>.</span>
      </h1>
      <div className="grid gap-10 md:grid-cols-2">
        {blogs.map(({ article, params }, index) => {
          const featured = index === 0;
          const cover = flickrCover(article.content);
          return (
            <Link
              key={params.article}
              href={`/blog/${params.year}/${params.article}`}
              className={`group text-neutral-600 no-underline ${featured ? "grid items-center gap-7 border-b border-neutral-300 pb-10 md:col-span-2 md:grid-cols-2 md:gap-10" : ""}`}
            >
              <div className={`relative grid aspect-[16/10] place-items-center overflow-hidden rounded-xl ${cover ? "" : "bg-black text-red-500"}`}>
                {cover ? (
                  <Image
                    unoptimized
                    fill
                    src={cover}
                    alt=""
                    priority={featured}
                    className="object-cover group-hover:scale-105 motion-safe:transition-transform motion-safe:duration-500"
                  />
                ) : <Wave />}
              </div>
              <div className={featured ? "" : "pt-6"}>
                <div className="flex items-center gap-4 font-mono text-xs uppercase tracking-wider">
                  {featured && (
                    <span className="bg-red-600 px-2 py-1 text-white">
                      Latest
                    </span>
                  )}
                  <time>
                    {DayUtils.from(article.date).format(DayUtils.displayFormat)}
                  </time>
                </div>
                <h2
                  className={`my-4 text-balance leading-[1.12] group-hover:text-red-700 ${featured ? "text-3xl lg:text-5xl" : "text-3xl md:text-4xl"}`}
                >
                  {article.title}
                </h2>
                <p className="line-clamp-3">{article.description}</p>
                <div className="flex flex-wrap justify-between gap-3 text-sm">
                  {article.author && <span>By {article.author}</span>}
                  <span className="font-semibold text-red-700">
                    Read article <FontAwesomeIcon icon={faArrowRight} />
                  </span>
                </div>
              </div>
            </Link>
          );
        })}
      </div>
    </>
  );
}
