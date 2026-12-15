import { Metadata } from "next";
import BlogList from "@/components/BlogList";
import { Collection } from "@/utils/collection";
import { siteUrl } from "@/utils/seo";

export const metadata: Metadata = {
  alternates: { canonical: siteUrl("/blog") },
  title: "blog",
  description: "Read sciwork community updates and reports from meetups, coding sprints, and workshops.",
};

const Page: React.FC = async () => {
  const collection = new Collection("blog");
  const blogs = await collection.listAll();
  return <BlogList blogs={blogs} />;
};

export default Page;
