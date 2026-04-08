/** @type {import('next').NextConfig} */
const nextConfig = {
  output: 'export',        // ← Uncomment only if you really need pure static export
  trailingSlash: true,

  images: {
    unoptimized: true, // ← This is the most reliable fix for production issues
    remotePatterns: [
      {
        protocol: "https",
        hostname: "coin-images.coingecko.com",
      },
      // Add more if you have other external image sources
      {
        protocol: "https",
        hostname: "**", // Optional: allows all https domains (less secure but useful for testing)
      },
    ],
  },
};

module.exports = nextConfig;
