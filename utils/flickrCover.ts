import { remark } from "remark";
import remarkMdx from "remark-mdx";

/** Finds the first Flickr image in Markdown or MDX image markup. */
export function flickrCoverDetails(content: string): { url: string; alt?: string } | undefined {
  const tree = remark().use(remarkMdx).parse(content);
  type Node = typeof tree | (typeof tree.children)[number];
  function find(node: Node): { url: string; alt?: string } | undefined {
    if (
      node.type === "image" &&
      node.url.startsWith("https://live.staticflickr.com/")
    )
      return { url: node.url, alt: meaningfulAlt(node.alt) };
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
      ) {
        const alt = node.attributes.find(
          (attribute) =>
            attribute.type === "mdxJsxAttribute" && attribute.name === "alt",
        );
        return {
          url: src.value,
          alt: meaningfulAlt(alt?.type === "mdxJsxAttribute" && typeof alt.value === "string" ? alt.value : undefined),
        };
      }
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

function meaningfulAlt(value: string | null | undefined): string | undefined {
  const alt = value?.trim();
  if (!alt || /^(?:_?DS[CF]|IMG|PXL|DSC|DCIM|JPEG|PHOTO)[_\s-]*\d[\w-]*(?:\.[a-z0-9]+)?$/i.test(alt)) return undefined;
  return alt;
}

export function flickrCover(content: string): string | undefined {
  return flickrCoverDetails(content)?.url;
}
