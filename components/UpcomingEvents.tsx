"use client";

import EventSection from "@/components/EventSection";
import { useEventClock } from "@/components/useEventClock";
import { nearestTimedEvent } from "@/utils/countdown";
import { filterEvents } from "@/utils/eventFilters";
import type { EventsData } from "@/utils/events";

export default function UpcomingEvents({ events, initialDate }: EventsData) {
  const { today, now } = useEventClock(events, initialDate);
  const upcoming = filterEvents(events, today, "", now).upcoming;
  const visible = upcoming.slice(0, 3);
  const nearest = nearestTimedEvent(
    visible,
    now ?? Date.parse(`${today}T00:00:00+08:00`),
  );
  if (!upcoming.length) return null;
  return (
    <EventSection
      events={visible}
      nearest={nearest}
      className="mb-12 border-b border-neutral-200"
    />
  );
}
