import Link from "next/link";
import EventCountdown from "@/components/EventCountdown";
import ExternalLink from "@/components/ExternalLink";
import { DayUtils } from "@/utils/date";
import { displayEventTime } from "@/utils/eventTime";
import type { EventSummary } from "@/utils/events";

export default function EventRow({
  event,
  showCountdown = false,
  past = false,
}: {
  event: EventSummary;
  showCountdown?: boolean;
  past?: boolean;
}) {
  const external = !/^\/(?!\/)/.test(event.href);
  const Component = external ? ExternalLink : Link;
  return (
    <Component
      href={event.href}
      className="group grid items-center gap-y-2 py-6 text-neutral-600 no-underline md:grid-cols-[12rem_1fr] md:gap-8"
    >
      <div
        className={`flex flex-wrap items-baseline gap-x-3 gap-y-1 font-mono text-sm tabular-nums md:flex-col md:text-base ${past ? "text-neutral-500" : "text-green-700"}`}
      >
        <time dateTime={event.date} className="font-medium">
          {DayUtils.from(event.date).format(DayUtils.displayFormat)}
        </time>
        {event.endDate && (
          <time dateTime={event.endDate}>
            – {DayUtils.from(event.endDate).format(DayUtils.displayFormat)}
          </time>
        )}
        {event.time && <span>{displayEventTime(event.time)}</span>}
        {showCountdown && <EventCountdown event={event} />}
      </div>
      <div className="min-w-0">
        <span className="font-mono text-xs lowercase text-neutral-500 md:text-sm">
          {event.type}
        </span>
        <h3
          className={`my-1 text-2xl leading-tight md:text-3xl ${past ? "group-hover:text-red-700" : "text-green-700 group-hover:text-green-900"}`}
        >
          {event.title}
        </h3>
        {event.location && (
          <span className="block text-sm">{event.location}</span>
        )}
      </div>
    </Component>
  );
}
