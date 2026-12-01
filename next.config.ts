import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Cache Components fica desligado: o site usa ISR com `export const revalidate`
  // (ver docs/DECISOES.md).
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;
