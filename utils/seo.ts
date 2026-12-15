export const collections = [
  "blog",
  "conference",
  "meetup",
  "scitalks",
  "sprint",
  "training",
];

export function siteUrl(path: string) {
  const base = new URL(process.env.SITEURL || "https://sciwork.dev");
  return new URL(path, base).toString();
}
