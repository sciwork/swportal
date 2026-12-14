import { buildCollection } from "@/utils/collection";

const collection = "scitalks";

const { generateStaticParams, generateMetadata, Page } =
  buildCollection(collection);

export { generateStaticParams, generateMetadata };

export default Page;
