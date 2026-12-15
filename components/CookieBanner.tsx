"use client";

import { useEffect, useState } from "react";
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
  useEffect(() => {
    setVisible(window.sciworkConsentEnabled === true && !getCookieConsent());
  }, []);
  if (!visible) return null;
  function choose(value: CookieConsentValue) {
    setCookieConsent(value);
    setVisible(false);
  }
  return (
    <section
      role="region"
      aria-label="Cookie consent"
      className="fixed inset-x-0 bottom-0 z-50 border-t border-neutral-300 bg-white shadow-lg"
    >
      <div className="shell flex max-h-[85vh] flex-col gap-4 overflow-y-auto py-5 sm:flex-row sm:items-center sm:justify-between sm:gap-8">
        <div className="max-w-3xl">
          <h2 className="m-0 text-3xl">We value your privacy</h2>
          <p className="mb-0 mt-2 text-sm leading-6 text-neutral-700">
            We use analytics cookies to understand how our site is used. Google
            Analytics loads only after you accept, starting on your next page
            load.{" "}
            <Link href="/cookie-policy">Cookie Policy</Link>
          </p>
        </div>
        <div className="flex flex-wrap gap-3 font-mono text-sm font-medium">
          <button
            type="button"
            onClick={() => choose("rejected")}
            className="min-h-11 rounded-lg bg-neutral-200 px-4 text-neutral-950 hover:bg-neutral-300"
          >
            Reject Analytics
          </button>
          <button
            type="button"
            onClick={() => choose("accepted")}
            className="action min-h-11"
          >
            Accept Analytics
          </button>
        </div>
      </div>
    </section>
  );
}
