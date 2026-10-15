/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{js,ts,jsx,tsx}"],
  theme: {
    extend: {
      colors: {
        bg: "#020A06",
        panel: "#0B3320",
        accent: "#C1FF72",
        primary: "#249344",
        danger: "#FF4D4D",
        warn: "#FFB020",
      },
      fontFamily: {
        anton: ["Anton", "sans-serif"],
        inter: ["Aptos", "Segoe UI", "Inter", "sans-serif"],
        mono: ["Cascadia Code", "JetBrains Mono", "Consolas", "monospace"],
      },
    },
  },
  plugins: [],
};
