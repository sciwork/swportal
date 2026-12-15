import { MDXRemote } from "next-mdx-remote-client/rsc";
import path from "path/posix";
import rehypeSlug from "rehype-slug";
import type { remark } from "remark";
import remarkGfm from "remark-gfm";
import constants from "@/configurations/constants";
import AgendaTable from "@/components/AgendaTable";
import Map from "@/components/Map";
import RegistrationButton from "@/components/RegistrationButton";
import TagIcon from "@/components/icons/TagIcon";
import * as markdown from "@/utils/markdown";

const components = {
  Map,
  AgendaTable,
  TagIcon,
  RegistrationButton,
};

// Legacy Flickr embeds add a clickable overlay after the page loads.
function staticFlickrPhotos() {
  type Root = ReturnType<typeof remark.parse>;
  function visit(node: Root | Root["children"][number]) {
    if (node.type === "mdxJsxFlowElement") {
      const embed = node.attributes.some(
        (attr) =>
          attr.type === "mdxJsxAttribute" &&
          ((node.name === "a" && attr.name === "data-flickr-embed") ||
            (node.name === "script" &&
              attr.name === "src" &&
              attr.value === "//embedr.flickr.com/assets/client-code.js")),
      );
      if (embed) {
        node.name = null;
        node.attributes = [];
      }
    }
    if ("children" in node) node.children.forEach(visit);
  }
  return visit;
}

const options = {
  disableImports: true,
  mdxOptions: {
    remarkPlugins: [remarkGfm, staticFlickrPhotos],
    rehypePlugins: [rehypeSlug],
  },
};

type RawContentProps = {
  content: string;
};

export const RawContent = ({ content }: RawContentProps) => {
  return (
    <MDXRemote source={content} options={options} components={components} />
  );
};

type ContentProps = {
  filePath: string;
};

const Content = async ({ filePath }: ContentProps) => {
  const data = await markdown.read(path.join(constants.CONTENT_DIR, filePath));

  return <RawContent content={data.content} />;
};

export default Content;
