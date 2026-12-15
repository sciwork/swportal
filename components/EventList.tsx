"use client";

import { useEffect, useRef, useState } from "react";
import {
  faArrowDown,
  faChevronDown,
  faSliders,
  faXmark,
} from "@fortawesome/free-solid-svg-icons";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import EventSection from "@/components/EventSection";
import FlickrPhoto from "@/components/FlickrPhoto";
import { useEventClock } from "@/components/useEventClock";
import { nearestTimedEvent } from "@/utils/countdown";
import { filterEvents } from "@/utils/eventFilters";
import type { EventsData } from "@/utils/events";

const pageSize = 12;
const groups = ["type", "year", "status"] as const;
const label = (value: string) =>
  value === "conference" ? "conference & seminar" : value;

function CheckboxGroup({
  name,
  values,
  selected,
  toggle,
}: {
  name: string;
  values: string[];
  selected: string[];
  toggle: (value: string) => void;
}) {
  const [open, setOpen] = useState(false);
  const root = useRef<HTMLDivElement>(null);
  const trigger = useRef<HTMLButtonElement>(null);
  useEffect(() => {
    if (!open) return;
    function closeOutside(event: PointerEvent) {
      if (event.target instanceof Node && !root.current?.contains(event.target))
        setOpen(false);
    }
    document.addEventListener("pointerdown", closeOutside);
    return () => document.removeEventListener("pointerdown", closeOutside);
  }, [open]);
  return (
    <div
      ref={root}
      className="relative min-w-0"
      onBlur={(e) => {
        if (e.relatedTarget && !e.currentTarget.contains(e.relatedTarget))
          setOpen(false);
      }}
      onKeyDown={(e) => {
        if (e.key === "Escape" && open) {
          setOpen(false);
          trigger.current?.focus();
        }
      }}
    >
      <span className="mb-1.5 block" id={`${name}-label`}>
        {name}
      </span>
      <button
        ref={trigger}
        aria-labelledby={`${name}-label ${name}-value`}
        aria-expanded={open}
        aria-controls={`${name}-choices`}
        onClick={() => setOpen(!open)}
        className="hidden h-12 w-full items-center justify-between rounded-md border border-neutral-500 px-3 text-neutral-950 hover:border-neutral-950 md:flex"
      >
        <span id={`${name}-value`}>
          {selected.length > 1
            ? `${selected.length} selected`
            : label(selected[0] ?? "all")}
        </span>
        <FontAwesomeIcon
          icon={faChevronDown}
          className={`text-xs ${open ? "rotate-180" : ""}`}
        />
      </button>
      <div
        role="group"
        aria-labelledby={`${name}-label`}
        id={`${name}-choices`}
        className={`grid grid-cols-2 gap-x-2 border-t border-neutral-200 md:absolute md:top-full md:z-10 md:mt-1 md:max-h-72 md:w-full md:grid-cols-1 md:overflow-y-auto md:rounded-md md:border md:bg-white md:p-1 ${name === "year" ? "min-[360px]:max-md:grid-cols-3" : ""} ${open ? "md:grid" : "md:hidden"}`}
      >
        {values.map((value) => (
          <label
            key={value}
            className={`flex min-h-11 cursor-pointer items-center gap-2 text-neutral-950 hover:bg-neutral-50 md:px-2 ${value === "conference" ? "col-span-full" : ""}`}
          >
            <input
              type="checkbox"
              name={name}
              value={value}
              checked={selected.includes(value)}
              onChange={() => toggle(value)}
              className="size-4 shrink-0 accent-red-700"
            />
            {label(value)}
          </label>
        ))}
      </div>
    </div>
  );
}

export default function EventList({ events, initialDate }: EventsData) {
  const filterTrigger = useRef<HTMLButtonElement>(null);
  const { today, now } = useEventClock(events, initialDate);
  const [search, setSearch] = useState("");
  const [limit, setLimit] = useState(pageSize);
  const [open, setOpen] = useState(false);
  useEffect(() => {
    const sync = () => {
      setSearch(location.search);
      setLimit(pageSize);
    };
    sync();
    window.addEventListener("popstate", sync);
    return () => window.removeEventListener("popstate", sync);
  }, []);
  const { options, selected, upcoming, past } = filterEvents(
    events,
    today,
    search,
    now,
  );
  const count = upcoming.length + past.length;
  const chips = groups.flatMap((key) =>
    selected[key].map((value) => ({ key, value })),
  );
  const activeCount = chips.length;
  function detailLink(event: EventsData["events"][number]) {
    if (!activeCount || !/^\/(?!\/)/.test(event.href)) return event;
    return { ...event, href: event.href + search };
  }
  const upcomingRows = upcoming.map(detailLink);
  const nearest = nearestTimedEvent(
    upcomingRows,
    now ?? Date.parse(`${today}T00:00:00+08:00`),
  );
  function update(key?: "type" | "year" | "status", value?: string) {
    const url = new URL(location.href);
    const params = url.searchParams;
    if (!key) Object.keys(selected).forEach((name) => params.delete(name));
    else if (!value) params.delete(key);
    else if (params.has(key, value)) params.delete(key, value);
    else params.append(key, value);
    history.pushState(null, "", url);
    setSearch(url.search);
    setLimit(pageSize);
  }
  return (
    <>
      <div className="flex flex-wrap items-baseline justify-between gap-x-4">
        <h1 className="index-title">
          events<span>.</span>
        </h1>
        <span role="status" className="font-mono text-sm text-neutral-600">
          {count} {count === 1 ? "event" : "events"}
        </span>
      </div>
      <FlickrPhoto
        photo="sprint"
        className="mb-5 aspect-[2/1] md:aspect-[3/1] [&_img]:object-[center_44%]"
      />
      <button
        ref={filterTrigger}
        className="flex min-h-12 w-full items-center gap-3 border-y border-neutral-500 font-mono text-sm font-medium text-neutral-950 md:hidden"
        aria-expanded={open}
        aria-controls="filters"
        onClick={() => setOpen(!open)}
      >
        <FontAwesomeIcon icon={faSliders} /> Filters
        {activeCount > 0 && ` (${activeCount})`}
        <FontAwesomeIcon
          icon={faChevronDown}
          className={`ml-auto text-xs ${open ? "rotate-180" : ""}`}
        />
      </button>
      <div
        id="filters"
        className={`${open ? "grid" : "hidden"} gap-4 py-4 font-mono text-sm text-neutral-600 md:grid md:grid-cols-[minmax(16rem,2fr)_minmax(10rem,1fr)_minmax(10rem,1fr)] md:pt-0`}
      >
        {groups.map((key) => (
          <CheckboxGroup
            key={key}
            name={key}
            values={options[key]}
            selected={selected[key]}
            toggle={(value) => update(key, value)}
          />
        ))}
        <button
          className="min-h-11 border-y border-neutral-500 font-medium text-red-700 hover:underline md:hidden"
          onClick={() => {
            setOpen(false);
            filterTrigger.current?.focus();
          }}
        >
          Show {count} {count === 1 ? "event" : "events"}
        </button>
      </div>
      {activeCount > 0 && (
        <div className="flex flex-wrap items-center gap-2 pt-2 font-mono text-sm">
          {chips.map(({ key, value }) => (
            <button
              key={value}
              aria-label={`Remove ${label(value)}`}
              className="flex min-h-11 items-center gap-1.5 rounded bg-neutral-100 px-2 font-medium hover:bg-neutral-200"
              onClick={() => update(key, value)}
            >
              {label(value)}
              <FontAwesomeIcon icon={faXmark} />
            </button>
          ))}
          <button
            className="min-h-11 px-2 font-medium text-red-700 hover:underline"
            onClick={() => update()}
          >
            Clear all
          </button>
        </div>
      )}
      {!count && <p className="py-8">No events match these filters.</p>}
      {upcoming.length > 0 && (
        <EventSection
          events={upcomingRows}
          nearest={nearest}
          className="mt-8 md:mt-10"
        />
      )}
      {past.length > 0 && (
        <EventSection
          events={past.slice(0, limit).map(detailLink)}
          past
          className={upcoming.length ? "mt-14 md:mt-20" : "mt-8 md:mt-10"}
        >
          {limit < past.length && (
            <button
              className="action mt-6 md:text-base"
              onClick={() => setLimit(limit + pageSize)}
            >
              Load more <FontAwesomeIcon icon={faArrowDown} />
            </button>
          )}
        </EventSection>
      )}
    </>
  );
}
