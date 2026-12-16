import Link from "next/link";
import {
  faDiscord,
  faFacebook,
  faFlickr,
  faGithub,
  faInstagram,
  faLinkedin,
  faThreads,
  faXTwitter,
} from "@fortawesome/free-brands-svg-icons";
import { faArrowUp, faUsers } from "@fortawesome/free-solid-svg-icons";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import ExternalLink from "@/components/ExternalLink";

const groups = {
  Community: {
    Organizers: [faUsers, "/about#organizers"],
    Discord: [faDiscord, "https://discord.gg/6MAkFrD"],
    GitHub: [faGithub, "https://github.com/sciwork"],
    Flickr: [faFlickr, "https://www.flickr.com/photos/sciwork/"],
  },
  "Follow us": {
    Instagram: [faInstagram, "https://www.instagram.com/sciworkdev/"],
    Threads: [faThreads, "https://www.threads.com/@sciworkdev"],
    Facebook: [faFacebook, "https://www.facebook.com/sciworkdev/"],
    "X (Twitter)": [faXTwitter, "https://x.com/sciwork"],
    LinkedIn: [faLinkedin, "https://www.linkedin.com/company/sciwork/"],
  },
} as const;

export default function Footer() {
  return (
    <footer id="contact-us" className="mt-auto bg-neutral-950 text-white">
      <div className="shell">
        <div className="grid grid-cols-2 gap-x-4 gap-y-8 border-y border-white/15 py-10 md:grid-cols-[2fr_1fr_1fr]">
          <div className="col-span-full md:col-span-1">
            <Link
              href="/"
              className="inline-flex items-center gap-3 font-yk text-5xl text-white no-underline"
            >
              sciwork
            </Link>
            <p className="mb-0 text-sm text-neutral-400">
              science, code, and open source.
            </p>
            <a
              href="mailto:contact@sciwork.dev"
              className="text-sm text-neutral-200 no-underline hover:underline"
            >
              contact@sciwork.dev
            </a>
          </div>
          {Object.entries(groups).map(([title, links]) => (
            <div
              key={title}
              className="flex flex-col items-start gap-3 font-mono text-sm"
            >
              <h2 className="m-0 mb-2 font-mono text-xs uppercase tracking-widest text-neutral-400 md:text-sm">
                {title}
              </h2>
              {Object.entries(links).map(([label, [icon, href]]) => {
                const Component = href.startsWith("https://") ? ExternalLink : Link;
                return (
                  <Component
                    key={href}
                    href={href}
                    className="flex items-center gap-2 text-neutral-300 no-underline hover:text-white"
                  >
                    <FontAwesomeIcon icon={icon} fixedWidth /> {label}
                  </Component>
                );
              })}
            </div>
          ))}
        </div>
        <div className="flex flex-wrap items-center justify-between gap-4 py-6 font-mono text-xs">
          <Link href="/cookie-policy" className="text-white no-underline hover:underline">
            Cookie policy
          </Link>
          <a href="#top" className="text-white no-underline">
            Back to top <FontAwesomeIcon icon={faArrowUp} />
          </a>
        </div>
      </div>
    </footer>
  );
}
