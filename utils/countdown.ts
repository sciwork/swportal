import type { EventSummary } from "./events";

export function eventTimes(event: EventSummary) {
  const range = event.time?.match(
    /^\s*(\d{1,2}):(\d{2})\s*[-–—]\s*(\d{1,2}):(\d{2})\s*$/,
  );
  if (!range) return null;
  const [, startHour, startMinute, endHour, endMinute] = range;
  if (
    [startHour, endHour].some((n) => Number(n) > 23) ||
    [startMinute, endMinute].some((n) => Number(n) > 59)
  )
    return null;
  const timestamp = (date: string, hour: string, minute: string) =>
    Date.parse(`${date}T${hour.padStart(2, "0")}:${minute}:00+08:00`);
  const start = timestamp(event.date, startHour, startMinute);
  const end = timestamp(event.endDate ?? event.date, endHour, endMinute);
  return Number.isFinite(start) && Number.isFinite(end) && end > start
    ? { start, end }
    : null;
}

export function countdown(event: EventSummary, now: number) {
  const times = eventTimes(event);
  if (!times) return null;
  if (now >= times.end) return { state: "finished" as const };
  if (now >= times.start) return { state: "happening" as const };
  let seconds = Math.ceil((times.start - now) / 1000);
  const days = Math.floor(seconds / 86400);
  seconds %= 86400;
  const hours = Math.floor(seconds / 3600);
  seconds %= 3600;
  const minutes = Math.floor(seconds / 60);
  seconds %= 60;
  return { state: "upcoming" as const, days, hours, minutes, seconds };
}

export function nearestTimedEvent(events: EventSummary[], now: number) {
  let nearest: EventSummary | undefined;
  let earliest = Infinity;
  for (const event of events) {
    const times = eventTimes(event);
    if (times && times.end > now && times.start < earliest) {
      earliest = times.start;
      nearest = event;
    }
  }
  return nearest;
}

export function compareEventDates(a: EventSummary, b: EventSummary) {
  const byDate = b.date.localeCompare(a.date);
  if (byDate) return byDate;
  const aStart = eventTimes(a)?.start;
  const bStart = eventTimes(b)?.start;
  if (aStart === undefined) return bStart === undefined ? 0 : -1;
  if (bStart === undefined) return 1;
  return bStart - aStart;
}
