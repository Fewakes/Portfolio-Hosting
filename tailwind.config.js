/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    "./app/**/*.{js,ts,jsx,tsx,mdx}",
    "./components/**/*.{js,ts,jsx,tsx,mdx}",
    "./lib/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        ink: {
          50: "#f6f8fc",
          100: "#e8ecf4",
          200: "#c6ccda",
          300: "#9aa2b7",
          400: "#6c748c",
          500: "#4a5168",
          600: "#2b3144",
          700: "#1b2030",
          800: "#121622",
          850: "#0d1019",
          900: "#090b13",
          950: "#05060b",
        },
        brand: {
          teal: "#2de2c4",
          cyan: "#47c6ff",
          amber: "#f6c453",
          violet: "#8f7cff",
          rose: "#ff7a90",
          mint: "#5eead4",
        },
      },
      fontFamily: {
        sans: [
          "var(--font-sans)",
          "ui-sans-serif",
          "system-ui",
          "-apple-system",
          "Segoe UI",
          "sans-serif",
        ],
        mono: [
          "var(--font-mono)",
          "ui-monospace",
          "SFMono-Regular",
          "Menlo",
          "Consolas",
          "monospace",
        ],
        serif: ["var(--font-serif)", "ui-serif", "Georgia", "serif"],
      },
      maxWidth: {
        site: "78rem",
      },
    },
  },
  plugins: [],
};
