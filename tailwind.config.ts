import type { Config } from "tailwindcss";

const config: Config = {
  theme: {
    extend: {
      colors: {
        accent: "#D4A853",
        surface: "#141210",
        "surface-2": "#1C1A17",
        "border-custom": "rgba(255,243,220,0.08)",
      },
    },
  },
};

export default config;
