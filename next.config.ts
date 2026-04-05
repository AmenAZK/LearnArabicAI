import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  async headers() {
    return [
      {
        source: "/(.*)",
        headers: [
          {
            key: "Content-Security-Policy",
            // Permettre 'unsafe-eval' pour éviter les erreurs d'extensions de navigateur
            value: "script-src 'self' 'unsafe-inline' 'unsafe-eval' https: http:; object-src 'none';",
          },
        ],
      },
    ];
  },
};

export default nextConfig;
