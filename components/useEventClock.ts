"use client";

import { useEffect, useState } from "react";
import { eventTimes } from "@/utils/countdown";
import { DayUtils } from "@/utils/date";
import type { EventSummary } from "@/utils/events";

export function useEventClock(events: EventSummary[], initialDate: string) {
  const [clock, setClock] = useState<{ today: string; now: number | null }>({
    today: initialDate,
    now: null,
  });

  useEffect(() => {
    let timer: ReturnType<typeof setTimeout>;
    const update = () => {
      clearTimeout(timer);
      const now = Date.now();
      const today = DayUtils.taipeiDate();
      setClock({ today, now });
      const midnight = Date.parse(`${today}T00:00:00+08:00`) + 86400000;
      const next = events.reduce((boundary, event) => {
        const times = eventTimes(event);
        if (!times) return boundary;
        const nextChange = times.start > now ? times.start : times.end;
        return nextChange > now ? Math.min(boundary, nextChange) : boundary;
      }, midnight);
      timer = setTimeout(update, Math.max(1, next - now));
    };
    update();
    document.addEventListener("visibilitychange", update);
    return () => {
      clearTimeout(timer);
      document.removeEventListener("visibilitychange", update);
    };
  }, [events]);
  return clock;
}
