import type { Config } from "tailwindcss";

export default {
  content: [
    "./pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./components/**/*.{js,ts,jsx,tsx,mdx}",
    "./contents/**/*.{js,ts,jsx,tsx,mdx}",
    "./app/**/*.{js,ts,jsx,tsx,mdx}",
    "./utils/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        discord: {
          DEFAULT: "#5865F2",
          hover: "#4752C4",
        },
      },
      fontFamily: {
        mono: ["var(--font-plex-mono)", "monospace"],
        yk: ["var(--font-yanone-kaffeesatz)", "sans-serif"],
      },
    },
  },
} satisfies Config;
