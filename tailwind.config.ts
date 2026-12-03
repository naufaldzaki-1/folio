import type { Config } from "tailwindcss";
import forms from "@tailwindcss/forms";

const config: Config = {
  // Scan only UI directories so Tailwind does not parse server/LLM/PDF modules.
  content: ["./src/app/**/*.{ts,tsx}", "./src/components/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        primary: "#8B5CF6",
        deep: "#6D28D9",
        white: "#FFFFFF",
        background: "#FAFAFC",
        text: "#18181B",
        secondary: "#71717A",
        border: "#E4E4E7",
      },
    },
  },
  plugins: [forms],
};
export default config;
