import { Collection } from "@/utils/collection";
import { compareEventDates } from "@/utils/countdown";
import { DayUtils } from "@/utils/date";

export type EventSummary = {
  type: string;
  href: string;
  title?: string;
  date: string;
  endDate?: string;
  time?: string;
  location?: string;
};

export async function getEvents() {
  const initialDate = DayUtils.taipeiDate();
  const entries = await new Collection([
    "sprint",
    "meetup",
    "scitalks",
    "training",
    "conference",
  ]).listAll();
  const events: EventSummary[] = entries.map(
    ({ collection, params, article }) => ({
      type: collection,
      href: article.externalUrl ?? `/${collection}/${params.year}/${params.article}`,
      title: article.title,
      date: DayUtils.from(article.eventDate ?? article.date).format(
        "YYYY-MM-DD",
      ),
      endDate: article.endDate
        ? DayUtils.from(article.endDate).format("YYYY-MM-DD")
        : undefined,
      time: article.eventTime,
      location: article.location,
    }),
  );
  events.sort(compareEventDates);
  return { events, initialDate };
}

export type EventsData = Awaited<ReturnType<typeof getEvents>>;
