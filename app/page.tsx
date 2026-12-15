import Link from "next/link";
import { faArrowRight } from "@fortawesome/free-solid-svg-icons";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import Content from "@/components/Content";
import FlickrPhoto from "@/components/FlickrPhoto";
import JsonLd from "@/components/JsonLd";
import UpcomingEvents from "@/components/UpcomingEvents";
import { getEvents } from "@/utils/events";
import { siteUrl } from "@/utils/seo";
import { organization } from "@/utils/structuredData";

export const metadata = {
  description:
    "sciwork is a community of researchers and engineers in Taiwan sharing scientific computing and open source software through coding sprints, meetups, workshops, and conferences.",
  alternates: { canonical: siteUrl("/") },
};

const Home: React.FC = async () => {
  const data = await getEvents();

  return (
    <>
      <JsonLd data={{ "@context": "https://schema.org", ...organization }} />
      <UpcomingEvents
        {...data}
        events={data.events.filter(
          (event) => (event.endDate ?? event.date) >= data.initialDate,
        )}
      />
      <section className="home-story pb-12">
        <div>
          <h2>About sciwork</h2>
          <FlickrPhoto
            photo="discussion"
            className="mt-6 aspect-[3/2] [&_img]:object-[32%_center]"
          />
        </div>
        <div className="lg:self-center">
          <Content filePath="index.mdx" />
          <Link className="mt-5 inline-flex items-center gap-2 font-mono text-sm font-medium no-underline hover:underline" href="/about">
            More about us <FontAwesomeIcon icon={faArrowRight} />
          </Link>
        </div>
      </section>
      <section className="home-story border-t border-neutral-300 pt-12">
        <h2>What we build</h2>
        <div>
          <p>
            We build open source software and learning resources for science and
            engineering. At our sprints, we bring problems from our own work,
            try out ideas together, and share what we learn. Writing a test,
            translating a guide, or asking a question about an example can all
            help someone else use what we build.
          </p>
          <Link className="mt-5 inline-flex items-center gap-2 font-mono text-sm font-medium no-underline hover:underline" href="/project">
            All projects <FontAwesomeIcon icon={faArrowRight} />
          </Link>
        </div>
      </section>
    </>
  );
};

export default Home;
