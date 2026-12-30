import type { Config } from "tailwindcss";

const config: Config = {
  content: ["./app/**/*.{ts,tsx}", "./components/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        forest: { 900: "#0f1f17", 800: "#16301f", 700: "#1f4530" },
        saffron: { 400: "#f2a541", 500: "#e58a1f" },
        maroon: { 600: "#8a2a2b" },
        sand: { 50: "#faf6ee", 100: "#f1e9d8" },
      },
      fontFamily: { serif: ["Georgia", "serif"] },
    },
  },
  plugins: [],
};
export default config;
