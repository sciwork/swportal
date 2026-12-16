"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import type { CookieConsentValue } from "@/configurations/constants";
import { getCookieConsent, setCookieConsent } from "@/utils/cookies";

declare global {
  interface Window {
    sciworkConsentEnabled?: boolean;
  }
}

export default function CookieBanner() {
  const [visible, setVisible] = useState(false);
  const bannerRef = useRef<HTMLElement>(null);
  useEffect(() => {
    setVisible(window.sciworkConsentEnabled === true && !getCookieConsent());
  }, []);
  useEffect(() => {
    const banner = bannerRef.current;
    if (!visible || !banner) return;
    const root = document.documentElement;
    const update = () => root.style.setProperty("--consent-height", `${banner.offsetHeight}px`);
    const observer = new ResizeObserver(update);
    observer.observe(banner);
    update();
    return () => {
      observer.disconnect();
      root.style.removeProperty("--consent-height");
    };
  }, [visible]);
  if (!visible) return null;
  function choose(value: CookieConsentValue) {
    setCookieConsent(value);
    setVisible(false);
  }
  return (
    <section
      ref={bannerRef}
      role="region"
      aria-label="Cookie consent"
      className="fixed inset-x-0 bottom-0 z-50 border-t border-neutral-300 bg-white shadow-lg"
    >
      <div className="shell flex max-h-[min(60dvh,calc(100dvh-8rem))] flex-col gap-4 overflow-y-auto py-5 sm:max-h-[min(85dvh,calc(100dvh-8rem))] sm:flex-row sm:items-center sm:justify-between sm:gap-8">
        <div className="max-w-3xl">
          <h2 className="m-0 text-3xl">We value your privacy</h2>
          <p className="mb-0 mt-2 text-sm leading-6 text-neutral-700">
            We use analytics cookies to understand how our site is used. Google
            Analytics loads only after you accept, starting on your next page
            load.{" "}
            <Link href="/cookie-policy">Cookie policy</Link>
          </p>
        </div>
        <div className="flex flex-wrap gap-3">
          <button
            type="button"
            onClick={() => choose("rejected")}
            className="action bg-neutral-200 text-neutral-950 hover:bg-neutral-300"
          >
            Reject analytics
          </button>
          <button
            type="button"
            onClick={() => choose("accepted")}
            className="action"
          >
            Accept analytics
          </button>
        </div>
      </div>
    </section>
  );
}
