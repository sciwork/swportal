"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { faArrowLeft } from "@fortawesome/free-solid-svg-icons";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import RegistrationButton from "@/components/RegistrationButton";
import { DayUtils } from "@/utils/date";
import { displayEventTime } from "@/utils/eventTime";
import type { EventSummary } from "@/utils/events";

export function BackToEvents({ collection }: { collection: string }) {
  const [search, setSearch] = useState("");
  useEffect(() => {
    setSearch(window.location.search);
  }, []);
  return (
    <Link
      href={`/events${search || `?type=${encodeURIComponent(collection)}`}`}
      className="action-link"
    >
      <FontAwesomeIcon icon={faArrowLeft} /> Back to events
    </Link>
  );
}

export function EventHeader({
  events,
  location,
  registration,
  children,
}: {
  events: EventSummary[];
  location?: string;
  registration?: string;
  children: React.ReactNode;
}) {
  const [event] = events;
  const format = (date: string) =>
    DayUtils.from(date).format("dddd, MMMM D, YYYY");
  return (
    <header className="flex flex-col items-start gap-4 border-y border-neutral-300 py-5">
      <div className="min-w-0">
        <div className="event-date font-mono text-sm tabular-nums leading-6 text-neutral-700 md:text-base">
          {children ?? (
            <>
              {/* swmailer reads the heading's siblings and requires exact strong labels. */}
              <h2 id="date" className="sr-only">
                Date
              </h2>
              <ul>
                <li>
                  <strong className="sr-only">Date</strong>
                  <span className="sr-only">: </span>
                  <time dateTime={event.date}>{format(event.date)}</time>
                </li>
                {event.endDate && (
                  <li>
                    –{" "}
                    <time dateTime={event.endDate}>
                      {format(event.endDate)}
                    </time>
                  </li>
                )}
                {event.time && (
                  <li>
                    <strong className="sr-only">Time</strong>
                    <span className="sr-only">: </span>
                    {displayEventTime(event.time)}
                  </li>
                )}
              </ul>
            </>
          )}
        </div>
        {location && (
          <span className="mt-1 block text-sm text-neutral-700">
            {location}
          </span>
        )}
      </div>
      {registration && (
        <div id="sign-up" className="shrink-0 empty:hidden">
          <RegistrationButton url={registration} text="Sign up now" />
        </div>
      )}
    </header>
  );
}

export function EventTOC({ bodyId = "event-body", minSections = 4 }: {
  bodyId?: string;
  minSections?: number;
} = {}) {
  const [sections, setSections] = useState<HTMLElement[]>([]);
  const [active, setActive] = useState("");
  useEffect(() => {
    const body = document.getElementById(bodyId);
    if (!body) {
      setSections([]);
      setActive("");
      return;
    }
    const headings = Array.from(
      body.querySelectorAll<HTMLElement>(":scope > :is(h1,h2,h3,h4,h5,h6)[id]"),
    ).filter((heading) => heading.id !== "");
    if (!headings.length || headings.length < minSections) {
      setSections([]);
      setActive("");
      return;
    }
    setSections(headings);
    function update() {
      const bottom =
        window.scrollY + window.innerHeight >=
        document.documentElement.scrollHeight - 1;
      const current = bottom
        ? headings.at(-1)
        : headings.filter((h) => h.getBoundingClientRect().top <= 120).at(-1);
      setActive((current ?? headings[0]).id);
    }
    update();
    window.addEventListener("scroll", update, { passive: true });
    window.addEventListener("resize", update);
    return () => {
      window.removeEventListener("scroll", update);
      window.removeEventListener("resize", update);
    };
  }, [bodyId, minSections]);
  type Section = { heading: HTMLElement; children: Section[] };
  const roots = useMemo(() => {
    const roots: Section[] = [];
    const stack: Section[] = [];
    for (const heading of sections) {
      const level = Number(heading.tagName.slice(1));
      while (stack.length && Number(stack[stack.length - 1].heading.tagName.slice(1)) >= level) {
        stack.pop();
      }
      const section: Section = { heading, children: [] };
      (stack.at(-1)?.children ?? roots).push(section);
      stack.push(section);
    }
    return roots;
  }, [sections]);
  if (!sections.length) return null;
  const renderSections = (items: Section[], nested = false) => (
    <ul className={`${nested ? "ml-4" : "ml-0"} my-0 list-none p-0`}>
      {items.map(({ heading, children }) => (
        <li key={heading.id}>
          <a
            href={`#${heading.id}`}
            aria-current={active === heading.id ? "location" : undefined}
            className="block py-1.5 text-neutral-600 no-underline hover:text-red-700 aria-[current=location]:text-red-700 aria-[current=location]:underline"
          >
            {heading.textContent}
          </a>
          {children.length > 0 && renderSections(children, true)}
        </li>
      ))}
    </ul>
  );
  return (
    <nav
      aria-label="On this page"
      className="sticky top-28 col-start-2 row-start-1 hidden max-h-[calc(100vh-8rem)] self-start overflow-auto font-mono text-sm lg:block"
    >
      {renderSections(roots)}
    </nav>
  );
}
