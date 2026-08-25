import type { Config } from "tailwindcss";

// Paleta pedida no briefing: azul marinho + cinza + laranja de destaque.
const config: Config = {
  content: ["./app/**/*.{ts,tsx}", "./components/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        navy: {
          50: "#eef2f9",
          100: "#d7e0ee",
          200: "#adc0dd",
          300: "#7f9dc9",
          400: "#4f76ac",
          500: "#345a8c",
          600: "#26456d",
          700: "#1c3454",
          800: "#14253c",
          900: "#0c1626",
          950: "#070d17",
        },
        accent: {
          50: "#fff4ed",
          100: "#ffe4d1",
          200: "#ffc39d",
          300: "#ff9c63",
          400: "#ff7a35",
          500: "#f5610f",
          600: "#d94a08",
          700: "#b3390a",
          800: "#8f2f10",
          900: "#742a10",
        },
      },
      fontFamily: {
        sans: ["var(--font-sans)", "system-ui", "sans-serif"],
      },
    },
  },
  plugins: [],
};

export default config;
