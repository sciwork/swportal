import clsx from "clsx";
import type { Metadata, Viewport } from "next";
import { IBM_Plex_Mono, Inter, Yanone_Kaffeesatz } from "next/font/google";
import { config } from "@fortawesome/fontawesome-svg-core";
import "@fortawesome/fontawesome-svg-core/styles.css";
import Container from "@/components/Container";
import CookieBanner from "@/components/CookieBanner";
import Footer from "@/components/Footer";
import Header, { HomeBanner } from "@/components/Header";
import { siteUrl } from "@/utils/seo";
import "./globals.css";

config.autoAddCss = false;

const inter = Inter({ subsets: ["latin"] });
const mono = IBM_Plex_Mono({
  subsets: ["latin"],
  weight: ["400", "500", "600"],
  variable: "--font-plex-mono",
});

const yanone = Yanone_Kaffeesatz({
  subsets: ["latin"],
  display: "swap",
  variable: "--font-yanone-kaffeesatz",
});

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
};

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl("/")),
  icons: {
    icon: [
      { url: "/favicon.ico", sizes: "16x16 32x32 48x48" },
      { url: "/icons/favicon-16x16.png", type: "image/png", sizes: "16x16" },
      { url: "/icons/favicon-32x32.png", type: "image/png", sizes: "32x32" },
    ],
    apple: { url: "/apple-touch-icon.png", sizes: "180x180", type: "image/png" },
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body
        id="top"
        className={clsx(
          "relative flex min-h-screen w-full flex-col overscroll-none bg-white antialiased",
          inter.className,
          yanone.variable,
          mono.variable,
        )}
      >
        <a
          href="#main-content"
          className="sr-only left-4 top-4 z-50 rounded-lg bg-white px-4 py-3 font-mono text-sm font-medium text-neutral-950 focus:not-sr-only focus:fixed"
        >
          Skip to content
        </a>
        <Header />
        <main id="main-content" tabIndex={-1}>
          <HomeBanner />
          <Container>{children}</Container>
        </main>
        <Footer />
        <CookieBanner />
      </body>
    </html>
  );
}
