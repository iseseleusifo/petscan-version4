/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{js,jsx}"],
  theme: {
    extend: {
      colors: {
        // FIXED: Use a custom name instead of overriding Tailwind's emerald
        // This preserves all emerald-50, emerald-100, etc. shades
        brand: {
          DEFAULT: "#003C25",
          light: "#e6f2ed",
          dark: "#002a1a",
        },
        // Keep emerald available for status colors
        // emerald-50, emerald-300, emerald-600, emerald-700 all work normally
      },
    },
  },
  plugins: [],
};
