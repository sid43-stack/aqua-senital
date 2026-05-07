import type { Config } from "tailwindcss";

export default {
  content: ["./index.html", "./src/**/*.{ts,tsx}"],
  theme: {
    extend: {
      fontFamily: {
        sans: ["Inter", "ui-sans-serif", "system-ui"],
      },
      colors: {
        bg: "#0a0f1e",
        card: "#0d1526",
        border: "#1e2d45",
        accent: "#00d4aa",
        danger: "#ff4757",
        warning: "#ffa502",
        muted: "#8892a4",
      },
      boxShadow: {
        glow: "0 0 0 1px rgba(0,212,170,0.15), 0 0 40px rgba(0,212,170,0.10)",
        dangerGlow: "0 0 0 1px rgba(255,71,87,0.22), 0 0 48px rgba(255,71,87,0.12)",
      },
      keyframes: {
        gradient: {
          "0%, 100%": { backgroundPosition: "0% 50%" },
          "50%": { backgroundPosition: "100% 50%" },
        },
        floaty: {
          "0%, 100%": { transform: "translateY(0px)" },
          "50%": { transform: "translateY(-12px)" },
        },
        ripple: {
          "0%": { transform: "scale(0.95)", opacity: "0.35" },
          "100%": { transform: "scale(1.25)", opacity: "0.0" },
        },
        scrollHint: {
          "0%, 100%": { transform: "translateY(0px)", opacity: "0.55" },
          "50%": { transform: "translateY(8px)", opacity: "1" },
        },
        pulseSoft: {
          "0%, 100%": { opacity: "0.55" },
          "50%": { opacity: "1" },
        },
        shimmer: {
          "0%": { transform: "translateX(-40%)" },
          "100%": { transform: "translateX(40%)" },
        },
      },
      animation: {
        gradient: "gradient 10s ease-in-out infinite",
        floaty: "floaty 6s ease-in-out infinite",
        ripple: "ripple 3.5s ease-out infinite",
        scrollHint: "scrollHint 1.5s ease-in-out infinite",
        pulseSoft: "pulseSoft 1.8s ease-in-out infinite",
        shimmer: "shimmer 1.4s ease-in-out infinite",
      },
    },
  },
  plugins: [],
} satisfies Config;

