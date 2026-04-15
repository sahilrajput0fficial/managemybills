/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  darkMode: "class",
  theme: {
    extend: {
      colors: {
        "primary": {
          DEFAULT: "#372fa2",
        },
        "background-light": "#f6f6f8",
        "background-dark": "#14131f",
      },
      fontFamily: {
        "display": ["Public Sans", "Inter", "sans-serif"]
      },
    },
  },
  plugins: [],
}
