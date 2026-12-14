import { Metadata } from "next";
import { siteUrl } from "@/utils/seo";
import Content from "@/components/Content";
import FlickrPhoto from "@/components/FlickrPhoto";

export const metadata: Metadata = {
  alternates: { canonical: siteUrl("/project") },
  title: "Projects",
  description: "Explore open source software and learning resources developed by the sciwork community.",
};

const Page: React.FC = () => {
  return (
    <>
      <div className="mb-12 grid items-center gap-6 md:grid-cols-2">
        <div>
          <h1 className="index-title">
            Projects<span>.</span>
          </h1>
          <p className="max-w-sm text-lg">
            Explore the open source projects we work on together at sciwork
            sprints.
          </p>
        </div>
        <FlickrPhoto
          photo="coding"
          className="aspect-[2/1] md:aspect-[3/2] [&_img]:object-[center_65%]"
        />
      </div>
      <div className="projects">
        <Content filePath="project/index.mdx" />
      </div>
    </>
  );
};

export default Page;
