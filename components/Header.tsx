"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { faDiscord } from "@fortawesome/free-brands-svg-icons";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import Banner from "@/components/Banner";
import ExternalLink from "@/components/ExternalLink";
import icon from "@/assets/android-chrome-192x192.webp";

const links = {
  events: "events",
  project: "projects",
  blog: "blog",
  about: "about",
};

export function HomeBanner() {
  return usePathname() === "/" ? <Banner /> : null;
}

export default function Header() {
  const [open, setOpen] = useState(false);
  const menuButtonRef = useRef<HTMLButtonElement>(null);
  const navRef = useRef<HTMLElement>(null);
  useEffect(() => {
    const desktop = window.matchMedia("(min-width: 768px)");
    const closeOnDesktop = () => {
      if (desktop.matches) setOpen(false);
    };
    desktop.addEventListener("change", closeOnDesktop);
    return () => desktop.removeEventListener("change", closeOnDesktop);
  }, []);
  useEffect(() => {
    if (!open || !menuButtonRef.current?.getClientRects().length) return;
    navRef.current?.querySelector("a")?.focus();
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setOpen(false);
        if (menuButtonRef.current?.getClientRects().length) {
          menuButtonRef.current.focus();
        }
      }
    };
    document.addEventListener("keydown", onKeyDown);
    return () => document.removeEventListener("keydown", onKeyDown);
  }, [open]);
  const pathname = usePathname();
  const section = pathname.split("/")[1];
  const current = [
    "sprint",
    "meetup",
    "scitalks",
    "conference",
    "training",
  ].includes(section)
    ? "events"
    : section;
  return (
    <header className={`sticky top-0 ${open ? "z-[60]" : "z-30"} border-b border-white/15 bg-black text-white`}>
      <div className="shell flex h-16 items-center justify-between md:h-20">
        <Link
          onClick={() => setOpen(false)}
          href="/"
          className="flex items-center gap-2 font-yk text-3xl font-medium text-white no-underline sm:text-4xl"
        >
          <Image src={icon} alt="" className="size-9" />
          sciwork
        </Link>
        <nav
          id="navigation"
          ref={navRef}
          className={`${open ? "flex" : "hidden"} absolute inset-x-0 top-full max-h-[calc(100dvh-4rem)] flex-col overflow-y-auto border-b border-neutral-800 bg-black px-6 py-2 md:static md:flex md:max-h-none md:flex-row md:gap-9 md:overflow-visible md:border-0 md:p-0`}
        >
          {Object.entries(links).map(([key, label]) => (
            <Link
              key={key}
              href={`/${key}`}
              onClick={() => setOpen(false)}
              aria-current={current === key ? "location" : undefined}
              className="flex min-h-14 items-center border-b border-neutral-800 font-mono text-sm font-medium text-neutral-200 no-underline last:border-0 hover:text-white aria-[current]:font-semibold aria-[current]:text-red-500 md:min-h-0 md:border-0 md:text-base"
            >
              {label}
            </Link>
          ))}
        </nav>
        <div className="flex items-center gap-1 text-xl">
          <ExternalLink
            href="https://discord.gg/6MAkFrD"
            className="inline-flex min-h-11 items-center whitespace-nowrap rounded-lg bg-discord px-3 font-mono text-sm font-medium text-white no-underline transition-colors hover:bg-discord-hover md:text-base"
          >
            <span className="inline-flex items-center gap-1.5 sm:gap-2">
              <FontAwesomeIcon icon={faDiscord} className="text-sm" /> join us
            </span>
          </ExternalLink>
          <button
            ref={menuButtonRef}
            type="button"
            aria-label={open ? "Close menu" : "Open menu"}
            aria-controls="navigation"
            aria-expanded={open}
            onClick={() => setOpen(!open)}
            className="flex size-11 shrink-0 items-center justify-center md:hidden"
          >
            <span aria-hidden="true" className="relative block h-5 w-5">
              <span
                className={`absolute left-0 top-1/2 block h-0.5 w-5 bg-white motion-safe:transition-transform motion-safe:duration-200 ${open ? "-translate-y-1/2 rotate-45" : "-translate-y-2"}`}
              />
              <span
                className={`absolute left-0 top-1/2 block h-0.5 w-5 -translate-y-1/2 bg-white motion-safe:transition-transform motion-safe:duration-200 ${open ? "scale-x-0" : ""}`}
              />
              <span
                className={`absolute left-0 top-1/2 block h-0.5 w-5 bg-white motion-safe:transition-transform motion-safe:duration-200 ${open ? "-translate-y-1/2 -rotate-45" : "translate-y-1.5"}`}
              />
            </span>
          </button>
        </div>
      </div>
    </header>
  );
}
