import type { Config } from "tailwindcss";

export default {
  content: ["./index.html", "./src/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        cream: "#FFF8F0",
        peach: "#FFD6A5",
        apricot: "#FFB86C",
        mint: "#B8F2D0",
        sage: "#D8F3DC",
        ink: "#263238",
      },
      boxShadow: {
        soft: "0 18px 55px rgba(38, 50, 56, 0.12)",
        lift: "0 12px 30px rgba(255, 184, 108, 0.22)",
      },
      fontFamily: {
        sans: [
          "Inter",
          "ui-sans-serif",
          "system-ui",
          "-apple-system",
          "BlinkMacSystemFont",
          "Segoe UI",
          "sans-serif",
        ],
      },
    },
  },
  plugins: [],
} satisfies Config;
