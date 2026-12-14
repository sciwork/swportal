import clsx from "clsx";
import type { Viewport } from "next";
import { IBM_Plex_Mono, Inter, Yanone_Kaffeesatz } from "next/font/google";
import { config } from "@fortawesome/fontawesome-svg-core";
import "@fortawesome/fontawesome-svg-core/styles.css";
import Container from "@/components/Container";
import CookieBanner from "@/components/CookieBanner";
import Footer from "@/components/Footer";
import Header from "@/components/Header";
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

export async function generateMetadata() {
  return {
    title: {
      default: "sciwork",
      template: "sciwork - %s",
    },
    description: "Science, code, and open source.",
    metadataBase: process.env.SITEURL && new URL(process.env.SITEURL),
    openGraph: {
      title: "sciwork",
      description: "science, code, and open source.",
      url: process.env.SITEURL,
      siteName: "sciwork",
      locale: "en_US",
      type: "website",
      images: [
        {
          url: "/sciworkbkg.webp",
          width: 1024,
          height: 512,
        },
      ],
    },
    twitter: {
      card: "summary_large_image",
      title: "sciwork",
      description: "science, code, and open source.",
      images: ["/sciworkbkg.webp"],
    },
    icons: {
      icon: [
        {
          url: "/icons/favicon.ico",
          sizes: "any",
        },
        {
          url: "/icons/favicon-16x16.png",
          type: "image/png",
          sizes: "16x16",
        },
        {
          url: "/icons/favicon-32x32.png",
          type: "image/png",
          sizes: "32x32",
        },
      ],
    },
  };
}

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
        <Header />
        <Container as="main">{children}</Container>
        <Footer />
        <CookieBanner />
      </body>
    </html>
  );
}
