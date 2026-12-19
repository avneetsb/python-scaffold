/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        // Bridge Tailwind utilities to the design-system tokens.
        brand: "var(--ds-color-brand-600)",
        surface: "var(--ds-surface)",
        ink: "var(--ds-text)",
      },
    },
  },
  plugins: [],
};
