/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        night: {
          50: "#f0f6ff",
          100: "#dceafe",
          200: "#c0dbfe",
          300: "#94c3fd",
          400: "#61a0fa",
          500: "#3d7ef6",
          600: "#275eeb",
          700: "#1f4ad8",
          800: "#203eaf",
          900: "#1f388a",
          950: "#0b1230",
        },
      },
      fontFamily: {
        sans: ["Manrope", "ui-sans-serif", "system-ui", "sans-serif"],
        display: ["Sora", "ui-sans-serif", "system-ui", "sans-serif"],
      },
    },
  },
  plugins: [],
};
