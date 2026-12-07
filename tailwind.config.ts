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
          bg: "#E2E9DC",
          sageSoft: "#DCE4D4",
          sageLight: "#E4EADF",
          card: "#F7F9F5",
          white: "#FFFFFF",
          dark: "#171C15",
          darkElevated: "#1F261C",
          textOnDark: "#F5F7F2",
          accent: "#7F996A",
          accentSoft: "#93AB7E",
          accentDeep: "#4A603A",
          muted: "#5C6657",
          border: "#C5D0BC",
          // Legacy keys mapped to new palette tokens
          surface: "#F7F9F5",
          elevated: "#DCE4D4",
          emerald: "#7F996A",
          cyan: "#93AB7E",
        },
      },
      fontFamily: {
        sans: ["var(--font-sans)", "Inter", "system-ui", "sans-serif"],
        mono: ["var(--font-mono)", "JetBrains Mono", "monospace"],
      },
      backgroundImage: {
        "grid-pattern":
          "linear-gradient(to right, rgba(23, 28, 21, 0.065) 1px, transparent 1px), linear-gradient(to bottom, rgba(23, 28, 21, 0.065) 1px, transparent 1px)",
      },
      boxShadow: {
        "emerald-glow": "0 12px 28px -8px rgba(23, 28, 21, 0.18)",
        "cyan-glow": "0 12px 28px -8px rgba(127, 153, 106, 0.28)",
        "sage-card": "0 8px 24px -10px rgba(23, 28, 21, 0.09)",
      },
    },
  },
  plugins: [],
};

export default config;
