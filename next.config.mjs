/** @type {import('next').NextConfig} */
const nextConfig = {
  experimental: {
    // Enables src/instrumentation.ts — runs once at server startup (cron init)
    instrumentationHook: true,
    // Keep these heavy server-only packages out of webpack's bundle.
    // Without this, webpack tries to statically bundle googleapis (thousands of
    // files) at dev-server startup and hangs indefinitely.
    serverComponentsExternalPackages: [
      "googleapis",
      "google-auth-library",
      "nodemailer",
      "node-cron",
    ],
  },
};

export default nextConfig;
