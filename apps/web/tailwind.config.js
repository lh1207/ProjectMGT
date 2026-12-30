/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{ts,tsx}"],
  theme: {
    extend: {
      fontFamily: {
        sans: [
          '"IBM Plex Sans"',
          "-apple-system",
          "BlinkMacSystemFont",
          '"Segoe UI"',
          "sans-serif",
        ],
        mono: [
          '"IBM Plex Mono"',
          "ui-monospace",
          "SFMono-Regular",
          "Menlo",
          "Monaco",
          "Consolas",
          "monospace",
        ],
      },
      colors: {
        canvas: "#F4F2EC",
        surface: "#FCFBF8",
        recessed: "#EAE6DD",
        hairline: "#DDD8CE",
        "hairline-strong": "#C7C1B4",
        ink: {
          DEFAULT: "#171715",
          secondary: "#4F4C46",
          muted: "#6B675E",
        },
        pine: {
          DEFAULT: "#1A5D44",
          hover: "#134734",
          soft: "#E5F0EB",
          border: "#B7D5C8",
        },
        cobalt: {
          DEFAULT: "#1E4E79",
          soft: "#E7EFF6",
          border: "#BFD2E4",
        },
        ochre: {
          DEFAULT: "#9A5B13",
          soft: "#F7EFE2",
          border: "#E3CDA9",
        },
        rust: {
          DEFAULT: "#B42318",
          hover: "#911C13",
          soft: "#FBECEB",
          border: "#EBC3BF",
        },
        board: {
          todo: "#5C5850",
          progress: "#1E4E79",
          review: "#9A5B13",
          done: "#1A5D44",
        },
      },
      boxShadow: {
        card: "0 1px 2px rgba(23, 23, 21, 0.05), 0 0 0 1px rgba(23, 23, 21, 0.04)",
        "card-hover":
          "0 3px 10px rgba(23, 23, 21, 0.08), 0 0 0 1px rgba(23, 23, 21, 0.08)",
        "card-drag":
          "0 12px 24px -6px rgba(23, 23, 21, 0.18), 0 0 0 1px rgba(26, 93, 68, 0.35)",
      },
    },
  },
  plugins: [],
};
