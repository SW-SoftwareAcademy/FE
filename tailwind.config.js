const { colors, fonts } = require("./src/shared/theme/colors");

module.exports = {
  content: ["./src/**/*.{ts,tsx}"],
  darkMode: "class",
  presets: [require("nativewind/preset")],
  theme: {
    extend: {
      colors,
      fontFamily: {
        regular: [fonts.regular],
        medium: [fonts.medium],
        bold: [fonts.bold],
      },
    },
  },
  plugins: [],
};
