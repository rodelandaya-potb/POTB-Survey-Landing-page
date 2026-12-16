/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{js,jsx}"],
  theme: {
    extend: {
      colors: {
        brand: {
          yellow1: "#FFDC48",
          yellow2: "#FFC648",
          orange: "#FCAE47",
          cyan: "#28CFE5",
          blue: "#1293C6",
          bluetext: "#0B6F9A",
          navy: "#0B3A57",
          ink: "#0E2433",
          muted: "#40596A",
          cream: "#FFFBF2",
          chip: "#E1F4FB",
        },
      },
    },
  },
  plugins: [],
};
