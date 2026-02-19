/** @type {import('next').NextConfig} */
const nextConfig = {
  // This is the fix for the "refused to connect" error in the preview iframe.
  // It tells the browser that it's safe to embed the application in another site.
  async headers() {
    return [
      {
        source: '/:path*',
        headers: [
          {
            key: 'X-Frame-Options',
            value: 'SAMEORIGIN',
          },
        ],
      },
    ];
  },
  images: {
    remotePatterns: [
      {
        protocol: 'https',
        hostname: 'images.unsplash.com',
      },
      {
        protocol: 'https',
        hostname: 'picsum.photos',
      },
      {
        protocol: 'https',
        hostname: 'storage.googleapis.com',
      },
      // Allow images from your Appwrite storage bucket
      {
        protocol: 'https',
        hostname: 'fra.cloud.appwrite.io',
      }
    ],
  },
};

export default nextConfig;
