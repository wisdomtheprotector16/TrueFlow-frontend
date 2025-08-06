/** @type {import('next').NextConfig} */
const nextConfig = {
  // Other configs...
  serverRuntimeConfig: {
    port: process.env.PORT || 3000, // Only affects server-side
  },
  publicRuntimeConfig: {
    // Client-side accessible variables
  },
  images: {
    remotePatterns: [
      {
        protocol: "https",
        hostname: "res.cloudinary.com",
        pathname: "/**",
      },
    ],
  },
  // Add headers to fix Google Sign-In CORS issues
  async headers() {
    return [
      {
        source: '/(.*)',
        headers: [
          {
            key: 'Cross-Origin-Opener-Policy',
            value: 'same-origin-allow-popups',
          },
          {
            key: 'Cross-Origin-Embedder-Policy',
            value: 'unsafe-none',
          },
        ],
      },
    ];
  },
};

export default nextConfig;