import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./app/**/*.{js,ts,jsx,tsx,mdx}",
    "./components/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        'primary-yellow': '#fbbf24',
        'primary-green': '#10b981',
        'primary-purple': '#a855f7',
      },
    },
  },
  plugins: [],
};

export default config;

