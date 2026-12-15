"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { faArrowLeft } from "@fortawesome/free-solid-svg-icons";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import RegistrationButton from "@/components/RegistrationButton";
import { DayUtils } from "@/utils/date";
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
                    {event.time}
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
    );
    const hasMainHeadings = headings.some(
      (heading) => heading.tagName === "H1" || heading.tagName === "H2",
    );
    const main = headings.filter((heading) =>
      hasMainHeadings
        ? heading.tagName === "H1" || heading.tagName === "H2"
        : heading.tagName === headings[0]?.tagName,
    );
    if (main.length < minSections) {
      setSections([]);
      setActive("");
      return;
    }
    setSections(main);
    function update() {
      const bottom =
        window.scrollY + window.innerHeight >=
        document.documentElement.scrollHeight - 1;
      const current = bottom
        ? main.at(-1)
        : main.filter((h) => h.getBoundingClientRect().top <= 120).at(-1);
      setActive((current ?? main[0]).id);
    }
    update();
    window.addEventListener("scroll", update, { passive: true });
    window.addEventListener("resize", update);
    return () => {
      window.removeEventListener("scroll", update);
      window.removeEventListener("resize", update);
    };
  }, [bodyId, minSections]);
  if (!sections.length) return null;
  const links = sections.map((h) => (
    <a
      key={h.id}
      href={`#${h.id}`}
      aria-current={active === h.id ? "location" : undefined}
      className="block py-1.5 text-neutral-600 no-underline hover:text-red-700 aria-[current=location]:text-red-700 aria-[current=location]:underline"
    >
      {h.textContent}
    </a>
  ));
  return (
    <nav
      aria-label="On this page"
      className="sticky top-28 col-start-2 row-start-1 hidden max-h-[calc(100vh-8rem)] self-start overflow-auto font-mono text-sm lg:block"
    >
      {links}
    </nav>
  );
}
