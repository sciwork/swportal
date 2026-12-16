import BlogList from "@/components/BlogList";
import { Collection } from "@/utils/collection";
import { pageMetadata } from "@/utils/seo";

export const metadata = pageMetadata(
  "/blog",
  "blog. | sciwork",
  "sciwork community updates, project notes, and reports from meetups, coding sprints, workshops, and conferences.",
);

const Page: React.FC = async () => {
  const collection = new Collection("blog");
  const blogs = await collection.listAll();
  return <BlogList blogs={blogs} />;
};

export default Page;
