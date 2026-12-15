import type { Metadata } from "next";
import { siteUrl } from "@/utils/seo";

export const metadata: Metadata = {
  title: "cookie policy",
  description: "Learn how sciwork uses cookies and how to manage your choice.",
  alternates: { canonical: siteUrl("/cookie-policy") },
};

export default function CookiePolicyPage() {
  return (
    <>
      <h1 className="index-title">
        cookie policy<span>.</span>
      </h1>
      <div className="reading pt-4">
        <p>
          We use cookies to remember your preferences and, with your consent,
          to understand how our website is used.
        </p>

        <h2>Essential cookies</h2>
        <p>
          We use{" "}
          <code className="break-all rounded bg-neutral-100 px-1 py-0.5 text-neutral-800">
            __sciwork_is_cookie_consented
          </code>{" "}
          to remember your choice for 365 days. This cookie is stored whether
          you accept or reject analytics cookies and is not used for tracking.
        </p>

        <h2>Analytics cookies</h2>
        <p>
          We use Google Analytics to understand website traffic and improve our
          content. Google Analytics is loaded only after you give your consent,
          starting on your next page load.
        </p>
        <p>
          For more information, see{" "}
          <a href="https://policies.google.com/technologies/cookies">
            how Google uses cookies
          </a>.
        </p>

        <h2>Managing cookies</h2>
        <p>
          You can change your choice by clearing this website&apos;s cookies in
          your browser settings. You will be asked again on your next visit.
        </p>
      </div>
    </>
  );
}
