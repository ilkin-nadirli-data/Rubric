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
          bg: "#090D16",
          surface: "#111827",
          elevated: "#162033",
          emerald: "#10B981",
          cyan: "#22D3EE",
        },
      },
      fontFamily: {
        sans: ["var(--font-sans)", "Inter", "system-ui", "sans-serif"],
        mono: ["var(--font-mono)", "JetBrains Mono", "monospace"],
      },
      backgroundImage: {
        "grid-pattern":
          "linear-gradient(to right, rgba(30, 41, 59, 0.35) 1px, transparent 1px), linear-gradient(to bottom, rgba(30, 41, 59, 0.35) 1px, transparent 1px)",
      },
      boxShadow: {
        "emerald-glow": "0 0 30px -5px rgba(16, 185, 129, 0.25)",
        "cyan-glow": "0 0 30px -5px rgba(34, 211, 238, 0.22)",
      },
    },
  },
  plugins: [],
};

export default config;
