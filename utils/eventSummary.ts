/** Identifies summary values that are already present in the article. */
export function repeatedEventDetails(
  content: string,
  date: string,
  time?: string,
  location?: string,
) {
  const sections = [
    ...content.matchAll(
      /^#{1,6}\s+([^\n]+)\n([\s\S]*?)(?=^#{1,6}\s|$(?![\s\S]))/gm,
    ),
  ];
  const section = (pattern: RegExp) =>
    sections
      .filter((match) => pattern.test(match[1].trim()))
      .map((match) => match[2])
      .join(" ");
  const dateContent = section(/^(date|time|date and time)$/i);
  const venueContent = section(/^(venue|location)$/i);
  const [year, month, day] = date.split("-");
  const monthName = [
    "January",
    "February",
    "March",
    "April",
    "May",
    "June",
    "July",
    "August",
    "September",
    "October",
    "November",
    "December",
  ][Number(month) - 1];
  const datePresent =
    Boolean(
      monthName &&
        new RegExp(
          `\\b${monthName}\\s+${Number(day)}(?:st|nd|rd|th)?\\b[^\\n]*\\b${year}\\b`,
          "i",
        ).test(dateContent),
    ) || dateContent.includes(date);
  const normalize = (value: string) =>
    value.replace(/\s+/g, " ").replace(/[–—]/g, "-").trim().toLowerCase();
  return {
    date: datePresent,
    time: Boolean(time && normalize(dateContent).includes(normalize(time))),
    location: Boolean(
      location && normalize(venueContent).includes(normalize(location)),
    ),
  };
}
