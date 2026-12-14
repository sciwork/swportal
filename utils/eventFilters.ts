import type { EventSummary } from "@/utils/events";
import { eventTimes } from "./countdown.ts";

export function filterEvents(
  events: EventSummary[],
  today: string,
  search: string,
  now?: number | null,
) {
  const params = new URLSearchParams(search);
  const options = {
    type: ["sprint", "meetup", "scitalks", "training", "conference"],
    year: Array.from(new Set(events.map((event) => event.date.slice(0, 4)))),
  };
  const types = options.type.filter((value) =>
    params.getAll("type").includes(value),
  );
  const years = options.year.filter((value) =>
    params.getAll("year").includes(value),
  );
  const status = params.get("status");
  const selected = {
    type: types,
    year: years,
    status: status === "past" || status === "upcoming" ? status : "",
  };
  const upcoming: EventSummary[] = [];
  const past: EventSummary[] = [];
  for (const event of events) {
    if (types.length && !types.includes(event.type)) continue;
    if (years.length && !years.includes(event.date.slice(0, 4))) continue;
    const times = now == null ? null : eventTimes(event);
    if (
      (event.endDate ?? event.date) >= today &&
      (now == null || !times || times.end > now)
    ) {
      if (status !== "past") upcoming.push(event);
    } else if (status !== "upcoming") past.push(event);
  }
  return { options, selected, upcoming: upcoming.reverse(), past };
}
