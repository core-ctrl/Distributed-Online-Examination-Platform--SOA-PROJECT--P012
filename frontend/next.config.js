/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  // Configure external image domains if needed
  images: {
    remotePatterns: [
      {
        protocol: 'https',
        hostname: 'images.unsplash.com',
      },
    ],
  },
};

module.exports = nextConfig;
