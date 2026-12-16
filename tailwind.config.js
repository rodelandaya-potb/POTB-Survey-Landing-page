/** @type {import('tailwindcss').Config} */
module.exports = {
  content: ["./App.js", "./src/**/*.{js,jsx}"],
  presets: [require("nativewind/preset")],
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
      fontFamily: {
        head: ["Poppins_700Bold"],
        headsemi: ["Poppins_600SemiBold"],
        body: ["Montserrat_400Regular"],
        bodymed: ["Montserrat_500Medium"],
        bodysemi: ["Montserrat_600SemiBold"],
      },
    },
  },
  plugins: [],
};
