import { promises as fs } from "fs";
import matter from "gray-matter";
import { remark } from "remark";
import remarkMdx from "remark-mdx";
// @ts-expect-error no type definition
import strip from "remark-mdx-to-plain-text";
import { dateOnly, eventStartDate } from "./structuredData.ts";
import { displayEventTime } from "./eventTime.ts";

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
const excerptLimit = 200;

type MarkdownNode = { type: string; children?: MarkdownNode[]; value?: string };

function text(node: MarkdownNode): string {
  if (node.type === "text" || node.type === "inlineCode")
    return node.value ?? "";
  if (node.type.startsWith("mdx")) return "";
  return node.children?.map(text).join("") ?? "";
}

function excerpt(value: string, limit = excerptLimit) {
  const chars = Array.from(value);
  if (chars.length <= limit) return value;
  return (
    chars
      .slice(0, limit - 1)
      .join("")
      .replace(/\s+[a-z0-9-]*$/i, "") + "…"
  );
}

function blogExcerpt(value: string) {
  if (Array.from(value).length <= excerptLimit) return value;
  const prefix = Array.from(value).slice(0, excerptLimit).join("");
  const sentences = [...prefix.matchAll(/[.!?。！？](?=\s|$|[^\x00-\x7f])/g)];
  const last = sentences.at(-1);
  return last ? prefix.slice(0, last.index + last[0].length) : excerpt(value);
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
    return { title, description: blogExcerpt(summary) };
  }
  const blocks = parser.parse(data.content).children;
  if (collection === "blog") {
    const paragraph = blocks
      .filter((b) => b.type === "paragraph")
      .map(text)
      .find((p) => p.trim());
    return {
      title,
      description: blogExcerpt(paragraph?.replace(/\s+/g, " ").trim() || title),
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
  const date = (start && end && start < end ? `${start} – ${end}` : start)
    ?.replaceAll("-", "/");
  const venue = /somewhere|^TBD$/i.test(data.location ?? "")
    ? undefined
    : data.location;
  const details = [date, data.eventTime && displayEventTime(data.eventTime), venue]
    .filter(Boolean)
    .join(", ");
  const focus = (talks.length
    ? talks
        .slice(0, 2)
        .map(({ topic, name }) => `${topic} (${name})`)
    : topics.slice(0, 3)).filter((item) => date || item !== title);
  const separator = talks.length ? "; " : ", ";
  const eventTitle = !date ? title : undefined;
  const budget = excerptLimit - (eventTitle ? Array.from(eventTitle).length + 3 : 0)
    - (details ? Array.from(details).length + 3 : 0);
  const selected: string[] = [];
  for (const item of focus) {
    if (Array.from([...selected, item].join(separator)).length <= budget) selected.push(item);
  }
  const fittingFocus = selected.join(separator);
  const candidate = (summary !== title && summary) || fittingFocus || focus[0] ||
    (lightningTalk && "Lightning talks and open discussion");
  const subject = candidate && budget > 1 ? excerpt(candidate, budget) : undefined;
  const description = [eventTitle, subject, details]
    .filter(Boolean)
    .join(" · ");
  return {
    title,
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
