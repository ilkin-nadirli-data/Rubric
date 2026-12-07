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
          bg: "#EEF2EC",
          bgAlt: "#F2F5F0",
          card: "#F8FAF7",
          cardSubtle: "#F5F8F3",
          chip: "#DCE7DC",
          chipSoft: "#E3ECE2",
          chipText: "#183326",
          green: "#198754",
          greenDeep: "#157347",
          heading: "#16211B",
          muted: "#4F5E55",
          border: "#D6DFD2",
          studio: "#1F2C27",
          // Legacy keys mapped cleanly to soft light palette
          surface: "#F8FAF7",
          elevated: "#F5F8F3",
          emerald: "#198754",
          cyan: "#157347",
        },
      },
      fontFamily: {
        sans: ["var(--font-sans)", "Inter", "system-ui", "sans-serif"],
        mono: ["var(--font-mono)", "JetBrains Mono", "monospace"],
      },
      backgroundImage: {
        "grid-pattern":
          "linear-gradient(to right, rgba(22, 33, 27, 0.045) 1px, transparent 1px), linear-gradient(to bottom, rgba(22, 33, 27, 0.045) 1px, transparent 1px)",
      },
      boxShadow: {
        "emerald-glow": "0 10px 24px -8px rgba(25, 135, 84, 0.22)",
        "cyan-glow": "0 10px 24px -8px rgba(21, 115, 71, 0.18)",
        "sage-card": "0 8px 24px -12px rgba(22, 33, 27, 0.08)",
      },
    },
  },
  plugins: [],
};

export default config;
