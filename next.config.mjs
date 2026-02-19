
/** @type {import('next').NextConfig} */

// Get the Appwrite hostname from the environment variable
const appwriteEndpoint = process.env.NEXT_PUBLIC_APPWRITE_ENDPOINT || '';
const appwriteHostname = appwriteEndpoint ? new URL(appwriteEndpoint).hostname : '';

// Define the Content Security Policy
// 'unsafe-eval' is needed for Next.js development mode due to how it handles Fast Refresh.
// 'unsafe-inline' is needed for styles. These can be tightened in production with a more complex setup.
const ContentSecurityPolicy = `
  default-src 'self';
  script-src 'self' 'unsafe-eval';
  style-src 'self' 'unsafe-inline' fonts.googleapis.com;
  img-src 'self' data: images.unsplash.com picsum.photos ${appwriteHostname};
  font-src 'self' fonts.gstatic.com;
  connect-src 'self' ${appwriteHostname} https://*.googleapis.com;
  media-src 'self' https://storage.googleapis.com https://cdn.pixabay.com ${appwriteHostname};
  frame-ancestors 'none';
`;

const nextConfig = {
  reactStrictMode: true,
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
        hostname: appwriteHostname,
      },
    ],
  },
  async headers() {
    return [
      {
        source: '/:path*',
        headers: [
          {
            key: 'Content-Security-Policy',
            value: ContentSecurityPolicy.replace(/\s{2,}/g, ' ').trim(),
          },
          {
            key: 'X-Frame-Options',
            value: 'DENY',
          },
          {
            key: 'X-Content-Type-Options',
            value: 'nosniff',
          },
          {
            key: 'Referrer-Policy',
            value: 'origin-when-cross-origin',
          },
        ],
      },
    ];
  },
};

export default nextConfig;
