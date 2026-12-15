import { remark } from "remark";
import remarkMdx from "remark-mdx";

/** Finds the first Flickr image in Markdown or MDX image markup. */
export function flickrCover(content: string): string | undefined {
  const tree = remark().use(remarkMdx).parse(content);
  type Node = typeof tree | (typeof tree.children)[number];
  function find(node: Node): string | undefined {
    if (
      node.type === "image" &&
      node.url.startsWith("https://live.staticflickr.com/")
    )
      return node.url;
    if (
      (node.type === "mdxJsxFlowElement" ||
        node.type === "mdxJsxTextElement") &&
      node.name === "img"
    ) {
      const src = node.attributes.find(
        (attribute) =>
          attribute.type === "mdxJsxAttribute" && attribute.name === "src",
      );
      if (
        src?.type === "mdxJsxAttribute" &&
        typeof src.value === "string" &&
        src.value.startsWith("https://live.staticflickr.com/")
      )
        return src.value;
    }
    if ("children" in node) {
      for (const child of node.children) {
        const image = find(child);
        if (image) return image;
      }
    }
    return undefined;
  }
  return find(tree);
}
