import { promises as fs } from "fs";
import matter from "gray-matter";
import { remark } from "remark";
import remarkMdx from "remark-mdx";
// @ts-expect-error no type definition
import strip from "remark-mdx-to-plain-text";
import { dateOnly, eventStartDate } from "./structuredData.ts";

export type FrontmatterType = {
  date: string;
  title?: string;
  author?: string;
  url?: string;
  externalUrl?: string;
  description?: string;
  location?: string;
  address?: string;
  registration?: string;
  mapUrl?: string;
  mapEmbed?: string;
  eventTime?: string;
  eventDate?: string;
  endDate?: string;
};

const parser = remark().use(remarkMdx);

type MarkdownNode = { type: string; children?: MarkdownNode[]; value?: string };

function text(node: MarkdownNode): string {
  if (node.type === "text" || node.type === "inlineCode")
    return node.value ?? "";
  if (node.type.startsWith("mdx")) return "";
  return node.children?.map(text).join("") ?? "";
}

function excerpt(value: string, limit = 200) {
  const chars = Array.from(value);
  if (chars.length <= limit) return value;
  return (
    chars
      .slice(0, limit - 1)
      .join("")
      .replace(/\s+[a-z0-9-]*$/i, "") + "…"
  );
}

function speaker(value: string) {
  return value
    .match(/^(?:speakers?|講者)\s*[:：]\s*(.+)/i)?.[1]
    .split(/\s+(?:is |-|\(discord:)/i)[0]
    .trim();
}

export function articleSummary(
  collection: string,
  data: FrontmatterType & { content: string },
) {
  const title = data.title?.trim() || collection;
  const summary = data.description?.replace(/\s+/g, " ").trim();
  if (collection === "blog" && summary) {
    return { title, description: excerpt(summary) };
  }
  const blocks = parser.parse(data.content).children;
  if (collection === "blog") {
    const paragraph = blocks
      .filter((b) => b.type === "paragraph")
      .map(text)
      .find((p) => p.trim());
    return {
      title,
      description: excerpt(paragraph?.replace(/\s+/g, " ").trim() || title),
    };
  }

  const topics: string[] = [];
  const talks: { topic: string; name: string }[] = [];
  let section = "";
  let heading = "";
  let lightningTalk = false;
  for (const block of blocks) {
    if (block.type === "heading") {
      const label = text(block).replace(/\s+/g, " ").trim();
      heading = label;
      if (block.depth <= 2) section = label;
      if (/^lightning talk$/i.test(label)) lightningTalk = true;
      if (
        block.depth === 3 &&
        /^(subjects|project list|talks?|講題|議程)$/i.test(section) &&
        !/^(free chat|free discussion|discussion|training|meeting:.*)$/i.test(
          label,
        )
      ) {
        topics.push(label);
      }
      if (/^座談會：|^training:|^career (conversation|roundtable)/i.test(label))
        topics.push(label);
    }
    if (block.type === "paragraph" && topics.includes(heading)) {
      const name = speaker(text(block));
      if (name) talks.push({ topic: heading, name });
    }
    if (block.type !== "list") continue;
    for (const item of block.children) {
      if (!item.children.length) continue;
      const first = text(item.children[0]).trim();
      const name = speaker(first);
      const nested = item.children.find((child) => child.type === "list");
      const presenter = nested && speaker(text(nested));
      if (name && topics.includes(heading))
        talks.push({ topic: heading, name });
      if (presenter && first) talks.push({ topic: first, name: presenter });
    }
  }
  const start = eventStartDate(collection, data);
  const end = dateOnly(data.endDate);
  const date = start && end && start < end ? `${start} – ${end}` : start;
  const venue = /somewhere|^TBD$/i.test(data.location ?? "")
    ? undefined
    : data.location;
  const details = [date, data.eventTime, venue].filter(Boolean).join(", ");
  const focus = talks.length
    ? talks
        .slice(0, 2)
        .map(
          ({ topic, name }) =>
            `${excerpt(topic, talks.length > 1 ? 54 : 90)} (${name})`,
        )
        .join("; ")
    : topics.slice(0, 3).join(", ");
  const topic = talks[0]?.topic || topics[0];
  const event =
    topic && !/cancelled|canceled|report/i.test(title)
      ? `${topic} | ${title}`
      : title;
  const subject =
    summary ||
    focus ||
    (lightningTalk && "Lightning talks and open discussion");
  const description = [subject, (!date || !subject) && title, details]
    .filter(Boolean)
    .join(" · ");
  return {
    title: event,
    description: excerpt(description.replace(/\s+/g, " ")),
  };
}

export const read = async (filePath: string, includeExcerpt = false) => {
  const fileContent = await fs.readFile(filePath, "utf8");
  const { data: frontmatter, content } = matter(fileContent);
  let description = frontmatter.description as string | undefined;

  if (includeExcerpt && !description) {
    const plainText = (
      await remark().use(remarkMdx).use(strip).process(content)
    )
      .toString()
      .trim();
    description =
      plainText.length > 200 ? plainText.slice(0, 200) + " ..." : plainText;
  }

  return {
    ...(frontmatter as FrontmatterType),
    description,
    content,
  };
};
