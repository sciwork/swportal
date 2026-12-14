"use client";

import { useEffect, useState } from "react";
import { countdown } from "@/utils/countdown";
import type { EventSummary } from "@/utils/events";

export default function EventCountdown({ event }: { event: EventSummary }) {
  const [now, setNow] = useState<number | null>(null);
  useEffect(() => {
    const update = () => setNow(Date.now());
    update();
    const timer = setInterval(update, 1000);
    return () => clearInterval(timer);
  }, []);
  const remaining = now === null ? null : countdown(event, now);
  if (now === null) {
    return <span aria-hidden="true" className="block min-h-4 w-full" />;
  }
  if (!remaining || remaining.state === "finished") return null;
  if (remaining.state === "happening") {
    return <span className="w-full text-xs text-green-700">Happening now</span>;
  }
  return (
    <span className="w-full text-xs tabular-nums text-neutral-500">
      Starts in{" "}
      {remaining.days > 0 && `${String(remaining.days).padStart(2, "0")}d `}
      {String(remaining.hours).padStart(2, "0")}:
      {String(remaining.minutes).padStart(2, "0")}:
      {String(remaining.seconds).padStart(2, "0")}
    </span>
  );
}
