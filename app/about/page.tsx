import { Metadata } from "next";
import Content from "@/components/Content";
import FlickrPhoto from "@/components/FlickrPhoto";
import { siteUrl } from "@/utils/seo";

export const metadata: Metadata = {
  title: "About",
  description: "Meet the organizers of sciwork, a community for scientific computing and open source software.",
  alternates: { canonical: siteUrl("/about") },
};

const Page: React.FC = () => {
  return (
    <>
      <h1 className="index-title">
        About<span>.</span>
      </h1>
      <FlickrPhoto
        photo="conference"
        className="aspect-[3/2] md:aspect-[5/2]"
      />
      <div className="people">
        <Content filePath="about/index.mdx" />
      </div>
    </>
  );
};

export default Page;
