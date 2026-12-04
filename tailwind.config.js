/** @type {import('tailwindcss').Config} */
module.exports = {
  content: ["./index.html", "./assets/js/**/*.js"],
  theme: {
    extend: {
      fontFamily: {
        thai: ['"TH SarabunIT9"', '"TH Sarabun New"', 'Sarabun', 'sans-serif'],
      },
      colors: {
        paper: "#FFFBF2",
        cream: "#FDF3E1",
        ink: "#20323F",
        brand: {
          50: "#EAF6FC",
          100: "#CDEAF7",
          200: "#9FD5EE",
          300: "#62B9E2",
          400: "#2E9CD1",
          500: "#1D7FB8",
          600: "#156596",
          700: "#114F76",
          800: "#0D3B58",
          900: "#0A2C42",
        },
        sun: { 100: "#FFF3D1", 200: "#FFE5A3", 300: "#FFD466", 400: "#F9BE33", 500: "#EBA419" },
        coral: { 100: "#FFE6E4", 200: "#FFC8C4", 300: "#FFA39D", 400: "#FA7A73", 500: "#EC5A52" },
        mint: { 100: "#DFF7EF", 200: "#B3EBD9", 300: "#7FDCBE", 400: "#4ACBA4", 500: "#22B08A" },
        plum: { 100: "#F0E7FF", 200: "#DCC9FF", 300: "#C1A0FF", 400: "#A277F5", 500: "#8455E0" },
      },
      boxShadow: {
        pop: "0 4px 0 0 rgba(32, 50, 63, 0.9)",
        "pop-sm": "0 2px 0 0 rgba(32, 50, 63, 0.9)",
        soft: "0 18px 40px -24px rgba(32, 50, 63, 0.45)",
        lift: "0 10px 24px -12px rgba(32, 50, 63, 0.35)",
      },
      borderRadius: {
        "4xl": "2rem",
        "5xl": "2.75rem",
      },
      keyframes: {
        "pop-in": {
          "0%": { transform: "scale(.94) translateY(6px)", opacity: "0" },
          "100%": { transform: "scale(1) translateY(0)", opacity: "1" },
        },
        "slide-up": {
          "0%": { transform: "translateY(14px)", opacity: "0" },
          "100%": { transform: "translateY(0)", opacity: "1" },
        },
        wiggle: {
          "0%,100%": { transform: "rotate(-2deg)" },
          "50%": { transform: "rotate(2deg)" },
        },
        "bounce-soft": {
          "0%,100%": { transform: "translateY(0)" },
          "50%": { transform: "translateY(-6px)" },
        },
        "pulse-ring": {
          "0%": { boxShadow: "0 0 0 0 rgba(29,127,184,.45)" },
          "70%": { boxShadow: "0 0 0 16px rgba(29,127,184,0)" },
          "100%": { boxShadow: "0 0 0 0 rgba(29,127,184,0)" },
        },
      },
      animation: {
        "pop-in": "pop-in .28s cubic-bezier(.2,.9,.3,1.2) both",
        "slide-up": "slide-up .35s ease-out both",
        wiggle: "wiggle .6s ease-in-out infinite",
        "bounce-soft": "bounce-soft 1.6s ease-in-out infinite",
        "pulse-ring": "pulse-ring 1.8s ease-out infinite",
      },
    },
  },
  plugins: [],
};
