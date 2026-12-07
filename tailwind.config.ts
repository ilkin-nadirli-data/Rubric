import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./src/pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/components/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/app/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/data/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        rubric: {
          bg: "#F8FAF6",
          card: "#FFFFFF",
          wash: "#E8F0E2",
          tint: "#DDF0E4",
          accent: "#1A8F5C",
          accentDeep: "#137A4E",
          dark: "#141816",
          darkElevated: "#1D231F",
          textOnDark: "#F4F7F5",
          muted: "#647068",
          border: "#E2E7DF",
          borderStrong: "#CFD8CA",
          // Legacy keys mapped cleanly to EcoTrack tokens
          surface: "#FFFFFF",
          elevated: "#E8F0E2",
          emerald: "#1A8F5C",
          cyan: "#137A4E",
        },
      },
      fontFamily: {
        sans: ["var(--font-sans)", "Inter", "system-ui", "sans-serif"],
        mono: ["var(--font-mono)", "JetBrains Mono", "monospace"],
      },
      backgroundImage: {
        "grid-pattern":
          "linear-gradient(to right, rgba(20, 24, 22, 0.045) 1px, transparent 1px), linear-gradient(to bottom, rgba(20, 24, 22, 0.045) 1px, transparent 1px)",
      },
      boxShadow: {
        "emerald-glow": "0 12px 28px -8px rgba(26, 143, 92, 0.22)",
        "cyan-glow": "0 12px 28px -8px rgba(19, 122, 78, 0.18)",
        "sage-card": "0 6px 22px -10px rgba(20, 24, 22, 0.07)",
      },
    },
  },
  plugins: [],
};

export default config;
