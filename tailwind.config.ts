import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./app/**/*.{js,ts,jsx,tsx,mdx}",
    "./components/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      keyframes: {
        floatUp: {
          "0%": { transform: "translateY(40px) scale(0.9)", opacity: "0" },
          "15%": { opacity: "1" },
          "100%": { transform: "translateY(-220px) scale(1.15)", opacity: "0" },
        },
        sway: {
          "0%, 100%": { transform: "translateX(0px)" },
          "50%": { transform: "translateX(22px)" },
        },
        bounceSoft: {
          "0%, 100%": { transform: "translateY(0)" },
          "50%": { transform: "translateY(-12px)" },
        },
        pulseGlow: {
          "0%, 100%": { opacity: "0.6", transform: "scale(1)" },
          "50%": { opacity: "1", transform: "scale(1.08)" },
        },
      },
      animation: {
        floatUp: "floatUp 3.5s ease-in-out infinite",
        sway: "sway 4s ease-in-out infinite",
        bounceSoft: "bounceSoft 1.8s ease-in-out infinite",
        pulseGlow: "pulseGlow 2.6s ease-in-out infinite",
      },
    },
  },
  plugins: [],
};

export default config;
