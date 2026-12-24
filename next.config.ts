import type { NextConfig } from "next";

const sviluppo = process.env.NODE_ENV === "development";

const csp = [
  "default-src 'self'",
  `script-src 'self' 'unsafe-inline'${sviluppo ? " 'unsafe-eval'" : ""}`,
  "style-src 'self' 'unsafe-inline'",
  "img-src 'self' data: blob:",
  `connect-src 'self'${sviluppo ? " ws:" : ""}`,
  "object-src 'none'",
  "base-uri 'self'",
  "form-action 'self'",
  "frame-ancestors 'none'",
].join("; ");

const nextConfig: NextConfig = {
  poweredByHeader: false,
  headers: async () => [
    {
      source: "/(.*)",
      headers: [
        { key: "X-Content-Type-Options", value: "nosniff" },
        { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
        { key: "Content-Security-Policy", value: csp },
        { key: "Permissions-Policy", value: "microphone=(), geolocation=()" },
      ],
    },
  ],
  // Gli indirizzi di prima portano alle sezioni nuove.
  redirects: async () =>
    [
      ["/ormoni", "/analisi"],
      ["/app", "/cibi"],
      ["/app/cibi", "/cibi"],
      ["/app/diario", "/diario"],
      ["/app/pasto/:id", "/diario/:id"],
      ["/app/profilo", "/profilo"],
    ].map(([source, destination]) => ({ source, destination, permanent: false })),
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
