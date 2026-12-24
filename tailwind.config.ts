import type { Config } from "tailwindcss";

export default {
  content: [
    "./src/pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/components/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/app/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        washi: "#F4EFE4",
        "washi-light": "#FAF6EE",
        "washi-dark": "#E6DEC8",
        sumi: "#1F1B18",
        "sumi-light": "#36312C",
        "sumi-muted": "#5C554E",
        nila: "#223A5E",
        "nila-light": "#315282",
        "nila-dark": "#16263E",
        vermilion: "#B7412E",
        "vermilion-hover": "#9C3423",
        kogane: "#C5A059",
        shoji: "#E8E0D0",
      },
      fontFamily: {
        serif: ["var(--font-shippori)", "Shippori Mincho", "serif"],
        sans: ["var(--font-zen)", "Zen Kaku Gothic New", "sans-serif"],
      },
    },
  },
  plugins: [],
} satisfies Config;
