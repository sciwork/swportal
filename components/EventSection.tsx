import EventRow from "@/components/EventRow";
import type { EventSummary } from "@/utils/events";

export default function EventSection({
  events,
  nearest,
  past = false,
  className,
  children,
}: {
  events: EventSummary[];
  nearest?: EventSummary;
  past?: boolean;
  className?: string;
  children?: React.ReactNode;
}) {
  return (
    <section className={className}>
      <h2
        className={`m-0 flex items-center gap-4 font-mono text-xs font-semibold uppercase tracking-wider md:text-sm ${past ? "text-neutral-600" : "text-green-800"}`}
      >
        {past ? "Past events" : "Upcoming events"}
        <span aria-hidden="true" className="h-px flex-1 bg-neutral-300" />
      </h2>
      <div className="divide-y divide-neutral-200">
        {events.map((event) => (
          <EventRow
            key={event.href}
            event={event}
            past={past}
            showCountdown={event === nearest}
          />
        ))}
      </div>
      {children}
    </section>
  );
}
