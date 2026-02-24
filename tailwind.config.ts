import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./src/pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/components/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/app/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        brand: {
          bg: "#FEFCE8",
          card: "#FEF9C3",
          border: "#FDE047",
          cta: "#CA8A04",
          text: "#713F12",
          muted: "#92400E",
        },
      },
      keyframes: {
        "pulse-yellow": {
          "0%, 100%": { backgroundColor: "#FEF9C3" },
          "50%": { backgroundColor: "#FDE047" },
        },
        "fade-in-up": {
          "0%": { opacity: "0", transform: "translateY(16px)" },
          "100%": { opacity: "1", transform: "translateY(0)" },
        },
        "pop-in": {
          "0%": { transform: "scale(0.85)", opacity: "0" },
          "100%": { transform: "scale(1)", opacity: "1" },
        },
        "spin-slow": {
          "0%": { transform: "rotate(0deg)" },
          "100%": { transform: "rotate(360deg)" },
        },
      },
      animation: {
        "pulse-yellow": "pulse-yellow 0.6s ease-in-out 3",
        "fade-in-up": "fade-in-up 0.4s ease-out forwards",
        "pop-in": "pop-in 0.35s cubic-bezier(0.34,1.56,0.64,1) forwards",
        "spin-slow": "spin-slow 2s linear infinite",
      },
    },
  },
  plugins: [],
};
export default config;
