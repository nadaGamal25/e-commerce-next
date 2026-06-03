import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./src/pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/components/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/app/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  // Dark mode is handled via CSS variables — no class toggle needed
  theme: {
    extend: {
      colors: {
        // Map CSS variables so Tailwind classes work with our tokens
        bg: {
          DEFAULT: "var(--color-bg)",
          card: "var(--color-bg-card)",
          raised: "var(--color-bg-raised)",
        },
        border: {
          DEFAULT: "var(--color-border)",
          mid: "var(--color-border-mid)",
        },
        txt: {
          primary:   "var(--color-text-primary)",
          secondary: "var(--color-text-secondary)",
          muted:     "var(--color-text-muted)",
        },
        accent: {
          DEFAULT: "var(--color-accent)",
          dim:     "var(--color-accent-dim)",
          glow:    "var(--color-accent-glow)",
        },
      },
      fontFamily: {
        display: ["var(--font-display)", "Georgia", "serif"],
        body:    ["var(--font-body)", "system-ui", "sans-serif"],
        mono:    ["var(--font-mono)", "monospace"],
      },
      animation: {
        "fade-up":      "fadeUp 0.5s cubic-bezier(0.16, 1, 0.3, 1) both",
        "fade-in":      "fadeIn 0.4s ease both",
        "slide-in-left":"slideInLeft 0.5s cubic-bezier(0.16, 1, 0.3, 1) both",
        "scale-in":     "scaleIn 0.3s cubic-bezier(0.16, 1, 0.3, 1) both",
        shimmer:         "shimmer 1.8s infinite",
        pulse:           "pulse 2s cubic-bezier(0.4, 0, 0.6, 1) infinite",
      },
      keyframes: {
        fadeUp: {
          from: { opacity: "0", transform: "translateY(16px)" },
          to:   { opacity: "1", transform: "translateY(0)" },
        },
        fadeIn: {
          from: { opacity: "0" },
          to:   { opacity: "1" },
        },
        slideInLeft: {
          from: { opacity: "0", transform: "translateX(-20px)" },
          to:   { opacity: "1", transform: "translateX(0)" },
        },
        scaleIn: {
          from: { opacity: "0", transform: "scale(0.95)" },
          to:   { opacity: "1", transform: "scale(1)" },
        },
        shimmer: {
          "0%":   { backgroundPosition: "-200% 0" },
          "100%": { backgroundPosition: "200% 0" },
        },
      },
      backgroundImage: {
        "gradient-radial":  "radial-gradient(var(--tw-gradient-stops))",
        "gradient-conic":   "conic-gradient(from 180deg at 50% 50%, var(--tw-gradient-stops))",
        "mesh-1": "radial-gradient(at 40% 20%, hsla(142, 60%, 45%, 0.08) 0, transparent 50%), radial-gradient(at 80% 0%, hsla(0, 0%, 100%, 0.03) 0, transparent 50%), radial-gradient(at 0% 100%, hsla(142, 60%, 30%, 0.06) 0, transparent 50%)",
      },
      transitionTimingFunction: {
        "out-expo": "cubic-bezier(0.16, 1, 0.3, 1)",
      },
    },
  },
  plugins: [],
};

export default config;