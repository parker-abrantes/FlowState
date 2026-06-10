import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./src/pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/components/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/app/**/*.{js,ts,jsx,tsx,mdx}"
  ],
  theme: {
    extend: {
      colors: {
        ink: "#172033",
        muted: "#657184",
        lab: "#f5f7fa",
        line: "#d9e0e8",
        teal: "#0f9f9a",
        cyan: "#2cb7d1",
        amber: "#d79325",
        danger: "#c6514a"
      },
      boxShadow: {
        panel: "0 16px 36px rgba(28, 45, 64, 0.08)"
      },
      fontFamily: {
        sans: ["Inter", "ui-sans-serif", "system-ui", "Segoe UI", "Arial", "sans-serif"],
        mono: ["Roboto Mono", "ui-monospace", "SFMono-Regular", "Consolas", "monospace"]
      }
    }
  },
  plugins: []
};

export default config;
