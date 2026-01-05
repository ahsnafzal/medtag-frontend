/** @type {import('tailwindcss').Config} */
module.exports = {
  content: ["./src/**/*.{js,jsx,ts,tsx}"],
  theme: {
    extend: {
      screens: {
        xs: "320px",
        sm: "600px",
        md: "768px",
        lg: "1024px",
        xl: "1280px",
        "2xl": "1536px",
      },
      colors: {
        primary: "#198754",
        secondary: "#F7F7F7",
      },
      fontFamily: {
        roboto: ["Roboto", "sans-serif"],
        proxima: ["Proxima Nova"],
      },
    },
  },
  plugins: [],
};
